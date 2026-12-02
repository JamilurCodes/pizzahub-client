export default function CustomerOrdersLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-3 w-32 rounded bg-black/8" />
        <div className="h-10 w-52 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-2xl rounded bg-black/5" />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-24 rounded-2xl border border-black/6 bg-white" />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-56 rounded-2xl border border-black/6 bg-white" />
        ))}
      </div>
    </div>
  )
}
