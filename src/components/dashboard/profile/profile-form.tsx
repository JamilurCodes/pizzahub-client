"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { CalendarDays, ImagePlus, LoaderCircle, Mail, Save, ShieldCheck, Trash2 } from "lucide-react"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth.client"
import type { UploadResponse } from "@/types/menu"
import type { DashboardRole } from "@/types/user"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

const roleLabels: Record<DashboardRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Administrator",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

function formatDate(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

export function ProfileForm({
  name,
  email,
  image,
  businessName,
  role,
  plan,
  planExpiresAt,
  memberSince,
}: {
  name: string
  email: string
  image: string | null
  businessName: string | null
  role: DashboardRole
  plan: string
  planExpiresAt: string | null
  memberSince: string
}) {
  const router = useRouter()
  const [fullName, setFullName] = useState(name)
  const [imageUrl, setImageUrl] = useState(image ?? "")
  const [business, setBusiness] = useState(businessName ?? "")
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const canUpload = role === "vendor" || role === "admin"
  const previewName = role === "vendor" ? business.trim() || fullName : fullName

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.add({
        type: "error",
        title: "Choose an image file",
        description: "Profile photos must be JPG, PNG, WebP or another image format.",
      })
      return
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.add({
        type: "error",
        title: "Image is too large",
        description: "Choose an image smaller than 5 MB.",
      })
      return
    }

    setUploading(true)

    try {
      const body = new FormData()
      body.append("image", file)

      const result = await apiFetch<UploadResponse>("/api/uploads", {
        method: "POST",
        body,
      })

      setImageUrl(result.url)
      toast.add({
        type: "success",
        title: "Photo uploaded",
        description: "Save your profile to use it everywhere on PizzaHub.",
      })
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not upload the photo",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = fullName.trim()
    const trimmedImage = imageUrl.trim()
    const trimmedBusiness = business.trim()

    if (trimmedName.length < 3) {
      toast.add({
        type: "error",
        title: "Add your name",
        description: "Use at least 3 characters so people know who they are talking to.",
      })
      return
    }

    if (role === "vendor" && trimmedBusiness.length < 3) {
      toast.add({
        type: "error",
        title: "Add your restaurant name",
        description: "Customers use this to recognise your kitchen.",
      })
      return
    }

    if (trimmedImage && !isHttpUrl(trimmedImage)) {
      toast.add({
        type: "error",
        title: "Check the photo link",
        description: "Use a full http:// or https:// image URL, or upload a file instead.",
      })
      return
    }

    setSaving(true)

    const { error } = await authClient.updateUser({
      name: trimmedName,
      image: trimmedImage,
      ...(role === "vendor" ? { businessName: trimmedBusiness } : {}),
    })

    setSaving(false)

    if (error) {
      toast.add({
        type: "error",
        title: "Could not save your profile",
        description: error.message ?? "Please check your details and try again.",
      })
      return
    }

    toast.add({
      type: "success",
      title: "Profile updated",
      description: "Your details are now up to date across PizzaHub.",
    })
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="rounded-2xl border-0 shadow-sm ring-1 ring-black/6">
        <CardHeader>
          <CardTitle>Personal details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 border-b border-black/6 pb-5 sm:flex-row sm:items-center">
            <UserAvatar name={previewName} image={imageUrl || null} className="size-16 text-lg" />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">Profile photo</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {canUpload
                  ? "Upload a square photo up to 5 MB, or paste an image URL."
                  : "Paste a link to a photo you already host online."}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {canUpload ? (
                  <label
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-input px-3 text-xs font-semibold transition-colors hover:bg-black/4"
                    aria-disabled={uploading}
                  >
                    {uploading ? (
                      <LoaderCircle className="size-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="size-3.5" />
                    )}
                    {uploading ? "Uploading…" : "Upload photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={uploading}
                      onChange={handleImageChange}
                    />
                  </label>
                ) : null}

                {imageUrl ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-9 rounded-lg px-3 text-xs font-semibold text-muted-foreground"
                    onClick={() => setImageUrl("")}
                  >
                    <Trash2 className="size-3.5" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          <FieldGroup className="mt-5 gap-4">
            <Field>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                name="name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className="h-11"
                autoComplete="name"
                minLength={3}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-business">Restaurant name</FieldLabel>
              <Input
                id="profile-business"
                name="businessName"
                value={business}
                onChange={(event) => setBusiness(event.target.value)}
                className="h-11"
                autoComplete="organization"
                placeholder="Your restaurant"
                disabled={role !== "vendor"}
                required={role === "vendor"}
              />
              <FieldDescription>
                {role === "vendor"
                  ? "Shown to customers on every menu item you publish."
                  : "Only vendor accounts have a restaurant name."}
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="profile-image">Profile image URL</FieldLabel>
              <Input
                id="profile-image"
                name="image"
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                className="h-11"
                placeholder="https://example.com/photo.jpg"
                autoComplete="photo"
              />
              <FieldDescription>
                Leave empty to show your initials instead of a photo.
              </FieldDescription>
            </Field>
          </FieldGroup>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={saving || uploading}
              className="h-11 rounded-xl px-5 text-sm font-semibold"
            >
              {saving ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
              {saving ? "Saving…" : "Save changes"}
            </Button>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Role and subscription stay under PizzaHub&apos;s control.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="h-fit rounded-2xl border-0 shadow-sm ring-1 ring-black/6">
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Email
              </p>
              <p className="truncate font-medium text-foreground">{email}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Role
              </p>
              <p className="font-medium text-foreground">{roleLabels[role]}</p>
            </div>
          </div>

          {role === "vendor" ? (
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Plan
                </p>
                <p className="font-medium capitalize text-foreground">{plan}</p>
                {plan === "premium" ? (
                  <p className="text-xs text-muted-foreground">
                    Renews until {formatDate(planExpiresAt)}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">Up to 3 active menu items</p>
                )}
              </div>
            </div>
          ) : null}

          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Member since
              </p>
              <p className="font-medium text-foreground">{formatDate(memberSince)}</p>
            </div>
          </div>

          <p className="rounded-xl bg-black/3 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            Need a different email or role? Contact PizzaHub support — those fields are locked on
            purpose so nobody can promote themselves.
          </p>
        </CardContent>
      </Card>
    </form>
  )
}
