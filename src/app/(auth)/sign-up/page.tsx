"use client"

import { useState, type SubmitEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Pizza,
  Store,
  UserRound,
} from "lucide-react"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { PasswordChecklist } from "@/components/auth/password-checklist"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth.client"
import { getSafeCallbackURL } from "@/lib/navigation"
import { isPasswordValid } from "@/lib/password"
import { isHttpUrl } from "@/lib/url"
import { cn } from "@/lib/utils"

type Role = "customer" | "vendor"

const roles: Array<{
  value: Role
  label: string
  description: string
  icon: typeof Pizza
}> = [
  {
    value: "customer",
    label: "Pizza lover",
    description: "Browse menus and order from local restaurants.",
    icon: Pizza,
  },
  {
    value: "vendor",
    label: "Restaurant owner",
    description: "Publish your menu and manage incoming orders.",
    icon: Store,
  },
]

export default function SignUpPage() {
  const router = useRouter()
  const [role, setRole] = useState<Role>("customer")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleOnSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get("name") ?? "").trim()
    const email = String(formData.get("email") ?? "").trim()
    const image = String(formData.get("image") ?? "").trim()
    const businessName = String(formData.get("businessName") ?? "").trim()

    if (name.length < 3) {
      toast.add({
        type: "error",
        title: "Add your name",
        description: "Enter your full name so vendors know who ordered.",
      })
      return
    }

    if (!email) {
      toast.add({
        type: "error",
        title: "Add your email",
        description: "We use your email to sign you in.",
      })
      return
    }

    if (!isPasswordValid(password)) {
      toast.add({
        type: "error",
        title: "Password needs work",
        description: "Use at least 6 characters with one uppercase and one lowercase letter.",
      })
      return
    }

    if (image && !isHttpUrl(image)) {
      toast.add({
        type: "error",
        title: "Check the photo link",
        description: "Use a full http:// or https:// image URL, or leave it empty.",
      })
      return
    }

    if (role === "vendor" && businessName.length < 3) {
      toast.add({
        type: "error",
        title: "Add your restaurant name",
        description: "Customers use this to recognise your kitchen.",
      })
      return
    }

    setSubmitting(true)

    const destination = getSafeCallbackURL("/dashboard")

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      image: image || undefined,
      role,
      businessName: role === "vendor" ? businessName : undefined,
      callbackURL: destination,
    })

    if (error) {
      setSubmitting(false)
      toast.add({
        type: "error",
        title: "Could not create your account",
        description: error.message ?? "Please check your details and try again.",
      })
      return
    }

    toast.add({
      type: "success",
      title: "Welcome to PizzaHub",
      description: "Your account is ready. Let's get you started.",
    })
    router.push(destination)
    router.refresh()
  }

  return (
    <div>
      <div className="mb-7">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-brand-orange">
          Join the table
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
          Create your PizzaHub account
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Order from neighbourhood kitchens or publish your own menu — it only takes a moment.
        </p>
      </div>

      <Card className="gap-0 rounded-3xl py-0 shadow-[0_30px_80px_-40px_rgba(23,19,16,0.35)] ring-1 ring-black/6">
        <CardContent className="p-6 sm:p-8">
          <GoogleAuthButton label="Sign up with Google" />

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-black/8" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-card px-3 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                or sign up with email
              </span>
            </div>
          </div>

          <form onSubmit={handleOnSubmit} noValidate>
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="name">Full name</FieldLabel>
                <div className="relative">
                  <UserRound
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="name"
                    name="name"
                    className="h-11 pl-9"
                    placeholder="Your name"
                    autoComplete="name"
                    minLength={3}
                    required
                  />
                </div>
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    className="h-11 pl-9"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <div className="relative">
                  <LockKeyhole
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className="h-11 pr-10 pl-9"
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <PasswordChecklist password={password} />
              </Field>

              <Field>
                <FieldLabel htmlFor="image">
                  Profile image URL{" "}
                  <span className="font-normal text-muted-foreground">(optional)</span>
                </FieldLabel>
                <Input
                  id="image"
                  name="image"
                  type="url"
                  className="h-11"
                  placeholder="https://example.com/photo.jpg"
                  maxLength={2048}
                />
              </Field>

              <Field>
                <FieldLabel>Account type</FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                  {roles.map((option) => {
                    const Icon = option.icon
                    const selected = role === option.value

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setRole(option.value)}
                        className={cn(
                          "relative rounded-lg border p-3 text-left transition-colors",
                          selected
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50",
                        )}
                        aria-pressed={selected}
                      >
                        {selected && (
                          <Check className="absolute right-2 top-2 size-4 text-primary" />
                        )}
                        <Icon className="mb-2 size-5 text-primary" />
                        <span className="block text-sm font-medium">{option.label}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {option.description}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </Field>

              {role === "vendor" && (
                <Field>
                  <FieldLabel htmlFor="businessName">Restaurant name</FieldLabel>
                  <div className="relative">
                    <Store
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="businessName"
                      name="businessName"
                      className="h-11 pl-9"
                      placeholder="Your restaurant"
                      autoComplete="organization"
                      minLength={3}
                      required
                    />
                  </div>
                  <FieldDescription>This name will be shown to customers.</FieldDescription>
                </Field>
              )}
            </FieldGroup>

            <Button
              type="submit"
              disabled={submitting}
              className="mt-5 h-12 w-full rounded-xl text-sm font-semibold"
            >
              {submitting ? "Creating account…" : "Create account"}
              {!submitting && <ArrowRight className="size-4" />}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-brand underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
