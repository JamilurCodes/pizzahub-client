import { DashboardComingSoon } from "@/components/dashboard/coming-soon"

function titleFor(section: string[]) {
  return section
    .map((part) => part.replace(/-/g, " "))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" / ")
}

export default async function AdminSectionPlaceholder({
  params,
}: {
  params: Promise<{ section: string[] }>
}) {
  const { section } = await params

  return (
    <DashboardComingSoon
      title={titleFor(section)}
      description="This admin section is next in the build. The management endpoints are already available, so the page will be wired up in a later phase."
    />
  )
}
