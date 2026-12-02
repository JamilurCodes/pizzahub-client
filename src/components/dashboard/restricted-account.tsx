import { ShieldAlert } from "lucide-react"

export function RestrictedAccount() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <ShieldAlert className="mx-auto size-9 text-red-700" />
        <h1 className="mt-4 text-2xl font-semibold text-red-950">Account access restricted</h1>
        <p className="mt-2 text-sm leading-relaxed text-red-900">
          This account cannot access protected PizzaHub features. Please contact the platform
          administrator.
        </p>
      </div>
    </section>
  )
}
