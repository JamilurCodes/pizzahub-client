import { UserRound } from "lucide-react"
import { DashboardComingSoon } from "@/components/dashboard/coming-soon"

export default function ProfilePage() {
  return (
    <DashboardComingSoon
      title="Profile settings"
      description="Update your name and profile image here. Role and subscription fields stay server-controlled and will never be editable from this form."
      icon={UserRound}
    />
  )
}
