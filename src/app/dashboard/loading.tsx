export default function DashboardLoading() {
  return (
    <div className="mx-auto w-full max-w-370 animate-pulse px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
      <div className="flex gap-6 lg:gap-10">
        <div className="hidden w-64 shrink-0 rounded-2xl border border-black/6 bg-white p-4 lg:block">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-black/8" />
            <div className="space-y-2">
              <div className="h-3 w-28 rounded bg-black/8" />
              <div className="h-2.5 w-36 rounded bg-black/5" />
            </div>
          </div>
          <div className="mt-6 space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-10 rounded-xl bg-black/5" />
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-6">
          <div className="space-y-3">
            <div className="h-3 w-28 rounded bg-black/8" />
            <div className="h-10 w-64 max-w-full rounded bg-black/8" />
            <div className="h-4 w-full max-w-xl rounded bg-black/5" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 rounded-2xl border border-black/6 bg-white" />
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
            <div className="h-64 rounded-2xl border border-black/6 bg-white" />
            <div className="h-64 rounded-2xl border border-black/6 bg-white" />
          </div>
        </div>
      </div>
    </div>
  )
}
