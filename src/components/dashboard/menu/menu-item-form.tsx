"use client"

import { useState, type ChangeEvent, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ImagePlus, LoaderCircle, Save, X } from "lucide-react"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api"
import { cn } from "@/lib/utils"
import { menuImageSrc } from "@/lib/url"
import {
  MENU_CATEGORIES,
  type MenuCategory,
  type UploadResponse,
  type VendorMenuItem,
  type VendorMenuItemResponse,
} from "@/types/menu"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_IMAGES = 4

function statusHelp(item: VendorMenuItem) {
  if (item.status === "pending") {
    return "This item is waiting for admin review. Editing the content keeps it pending."
  }
  if (item.status === "rejected") {
    return "Saving content changes resubmits this item for admin review."
  }
  if (item.status === "inactive") {
    return "This item is hidden from customers. Activating it is done from My menu."
  }
  return "This item is live. Saving content changes keeps it approved."
}

export function MenuItemForm({
  mode,
  item,
}: {
  mode: "create" | "edit"
  item?: VendorMenuItem
}) {
  const router = useRouter()
  const [itemName, setItemName] = useState(item?.itemName ?? "")
  const [category, setCategory] = useState<MenuCategory>(item?.category ?? MENU_CATEGORIES[0])
  const [description, setDescription] = useState(item?.description ?? "")
  const [price, setPrice] = useState(item ? String(item.price) : "")
  const [location, setLocation] = useState(item?.location ?? "")
  const [images, setImages] = useState<string[]>(item?.images ?? [])
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""

    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.add({
        type: "error",
        title: "Choose an image file",
        description: "Menu photos must be JPG, PNG, WebP or another image format.",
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

      setImages((current) => [...current, result.url].slice(0, MAX_IMAGES))
      toast.add({
        type: "success",
        title: "Image uploaded",
        description: "The photo is ready to use on this item.",
      })
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not upload the image",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = itemName.trim()
    const trimmedDescription = description.trim()
    const trimmedLocation = location.trim()
    const numericPrice = Number(price)

    if (trimmedName.length < 2) {
      toast.add({ type: "error", title: "Add an item name", description: "Use at least 2 characters." })
      return
    }

    if (trimmedDescription.length < 10) {
      toast.add({
        type: "error",
        title: "Describe the item",
        description: "Use at least 10 characters so customers know what they are ordering.",
      })
      return
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      toast.add({ type: "error", title: "Enter a valid price", description: "The price must be greater than zero." })
      return
    }

    if (trimmedLocation.length < 2) {
      toast.add({ type: "error", title: "Add a location", description: "Enter the area or city for this item." })
      return
    }

    if (images.length === 0) {
      toast.add({ type: "error", title: "Upload an item image", description: "At least one photo is required." })
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        itemName: trimmedName,
        category,
        description: trimmedDescription,
        price: numericPrice,
        location: trimmedLocation,
        images,
      }

      const result = await apiFetch<VendorMenuItemResponse>(
        mode === "edit" && item ? `/api/vendor/menu/${item.id}` : "/api/vendor/menu",
        {
          method: mode === "edit" ? "PATCH" : "POST",
          body: JSON.stringify(payload),
        },
      )

      if (mode === "create") {
        toast.add({
          type: "success",
          title: "Item submitted for review",
          description: `${result.item.itemName} is pending until an admin approves it.`,
        })
      } else if (item?.status === "rejected") {
        toast.add({
          type: "success",
          title: "Item resubmitted",
          description: "Your changes were saved and the item is pending review again.",
        })
      } else {
        toast.add({
          type: "success",
          title: "Item updated",
          description: "Your menu changes have been saved.",
        })
      }

      router.push("/dashboard/vendor/menu")
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: mode === "edit" ? "Could not update this item" : "Could not create this item",
        description: error instanceof ApiError ? error.message : "Please check your connection and try again.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const busy = submitting || uploading

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {item ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-black/6 bg-card px-4 py-3">
          <StatusBadge status={item.status} />
          <p className="text-sm text-muted-foreground">{statusHelp(item)}</p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-black/6 bg-card p-5 shadow-sm sm:p-6">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="item-name">Item name</FieldLabel>
              <Input
                id="item-name"
                value={itemName}
                onChange={(event) => setItemName(event.target.value)}
                maxLength={120}
                placeholder="Margherita pizza"
                className="h-11 rounded-xl"
                required
              />
              <FieldDescription>2–120 characters.</FieldDescription>
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="item-category">Category</FieldLabel>
                <select
                  id="item-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as MenuCategory)}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-3 focus:ring-brand/10"
                >
                  {MENU_CATEGORIES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </Field>

              <Field>
                <FieldLabel htmlFor="item-price">Price (USD)</FieldLabel>
                <Input
                  id="item-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="14.99"
                  className="h-11 rounded-xl"
                  required
                />
                <FieldDescription>Must be greater than zero.</FieldDescription>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="item-description">Description</FieldLabel>
              <textarea
                id="item-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                minLength={10}
                maxLength={1000}
                rows={5}
                placeholder="Describe the dough, toppings and what makes this item special."
                className="w-full resize-y rounded-xl border border-input bg-card px-3 py-3 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-brand focus:ring-3 focus:ring-brand/10"
                required
              />
              <FieldDescription>10–1000 characters.</FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="item-location">Location (area / city)</FieldLabel>
              <Input
                id="item-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                maxLength={120}
                placeholder="Gulshan, Dhaka"
                className="h-11 rounded-xl"
                required
              />
              <FieldDescription>2–120 characters.</FieldDescription>
            </Field>
          </FieldGroup>
        </div>

        <div className="rounded-2xl border border-black/6 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">Item photos</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Upload up to {MAX_IMAGES} images. The first image is used on menu cards.
              </p>
            </div>
            <span className="rounded-full bg-black/6 px-2 py-1 text-xs font-semibold text-foreground/60">
              {images.length}/{MAX_IMAGES}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {images.map((image, index) => (
              <div
                key={`${image}-${index}`}
                className="group relative aspect-4/3 overflow-hidden rounded-xl border border-black/6 bg-secondary"
              >
                <Image
                  src={menuImageSrc(image)}
                  alt={`${itemName || "Menu item"} photo ${index + 1}`}
                  fill
                  sizes="(max-width: 640px) 45vw, 180px"
                  className="object-cover"
                />
                {index === 0 ? (
                  <span className="absolute left-2 top-2 rounded-full bg-card/95 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-brand shadow-sm">
                    Cover
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute right-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-ink/70 text-white transition-colors hover:bg-ink/85 focus-visible:outline-2 focus-visible:outline-white"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}

            {images.length < MAX_IMAGES ? (
              <label
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "flex aspect-4/3 h-auto w-full cursor-pointer flex-col gap-2 rounded-xl border-dashed text-xs font-semibold",
                  uploading && "pointer-events-none opacity-60",
                )}
              >
                {uploading ? (
                  <LoaderCircle className="size-5 animate-spin" />
                ) : (
                  <ImagePlus className="size-5" />
                )}
                {uploading ? "Uploading…" : "Upload image"}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={uploading}
                  onChange={handleImageChange}
                />
              </label>
            ) : null}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Images are uploaded to ImgBB. Maximum 5 MB per file.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          disabled={busy}
          className="h-11 rounded-xl px-5 text-sm font-semibold"
        >
          {submitting ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
          {submitting ? "Saving…" : mode === "edit" ? "Save changes" : "Submit for review"}
        </Button>
        <Link
          href="/dashboard/vendor/menu"
          className={buttonVariants({
            variant: "outline",
            className: "h-11 rounded-xl px-5 text-sm font-semibold",
          })}
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}
