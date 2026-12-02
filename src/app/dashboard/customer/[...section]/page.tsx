import { DashboardComingSoon } from "@/components/dashboard/coming-soon"

function titleFor(section: string[]) {
  return section
    .map((part) => part.replace(/-/g, " "))
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" / ")
}

export default async function CustomerSectionPlaceholder({
  params,
}: {
  params: Promise<{ section: string[] }>
}) {
  const { section } = await params

  return (
    <DashboardComingSoon
      title={titleFor(section)}
      description="This customer section is next in the build. Your order history will be wired up to the API in the next phase."
    />
  )
}
