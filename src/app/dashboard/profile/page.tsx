import { UserRound } from "lucide-react"
import { ProfileForm } from "@/components/dashboard/profile/profile-form"
import { getDashboardSession } from "@/lib/dashboard"
import { normalizeRole } from "@/types/user"

export const metadata = {
  title: "Profile settings",
}

export default async function ProfilePage() {
  const session = await getDashboardSession("/dashboard/profile")
  const user = session.user

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
          Account settings
        </p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <UserRound className="size-7 text-brand" />
          Profile settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Keep your name, photo and restaurant details current. Role and subscription are managed by
          PizzaHub and can never be changed from this form.
        </p>
      </header>

      <ProfileForm
        name={user.name}
        email={user.email}
        image={user.image ?? null}
        businessName={user.businessName ?? null}
        role={normalizeRole(user.role)}
        plan={user.subscriptionPlan ?? "free"}
        planExpiresAt={user.subscriptionExpiresAt ? user.subscriptionExpiresAt.toISOString() : null}
        memberSince={user.createdAt.toISOString()}
      />
    </div>
  )
}
