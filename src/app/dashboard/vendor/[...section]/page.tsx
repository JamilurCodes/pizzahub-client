import { DashboardComingSoon } from "@/components/dashboard/coming-soon"

function titleFor(section: string[]) {
  return section
    .map((part) => part.replace(/-/g, " "))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" / ")
}

export default async function VendorSectionPlaceholder({
  params,
}: {
  params: Promise<{ section: string[] }>
}) {
  const { section } = await params

  return (
    <DashboardComingSoon
      title={titleFor(section)}
      description="This vendor section is next in the build. The API endpoints are already available, so the page will be wired up in the next phase."
    />
  )
}
