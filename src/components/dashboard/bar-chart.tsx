import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

type BarDatum = {
  label: string
  value: number
  hint?: string
}

const barColours = ["bg-brand", "bg-brand-orange", "bg-green-600", "bg-foreground/60"]

export function DashboardBarChart({
  title,
  description,
  data,
}: {
  title: string
  description?: string
  data: BarDatum[]
}) {
  const max = Math.max(1, ...data.map((entry) => entry.value))

  return (
    <Card className="rounded-2xl border-0 shadow-[0_14px_40px_-32px_rgba(23,19,16,0.45)] ring-1 ring-black/6">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground">No data yet.</p>
        ) : (
          <div className="space-y-4">
            {data.map((entry, index) => (
              <div key={entry.label}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-foreground">{entry.label}</span>
                  <span className="text-right text-xs text-muted-foreground">
                    <span className="text-sm font-semibold text-foreground">{entry.value}</span>
                    {entry.hint ? ` · ${entry.hint}` : ""}
                  </span>
                </div>
                <div
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-black/6"
                  role="img"
                  aria-label={`${entry.label}: ${entry.value}`}
                >
                  <div
                    className={`h-full rounded-full ${barColours[index % barColours.length]}`}
                    style={{ width: `${Math.max(entry.value === 0 ? 0 : 6, Math.round((entry.value / max) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
