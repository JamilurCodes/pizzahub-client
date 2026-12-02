export default function VendorMenuLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-3 w-32 rounded bg-black/8" />
        <div className="h-10 w-56 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-xl rounded bg-black/5" />
      </div>

      <div className="h-16 rounded-2xl border border-black/6 bg-white" />

      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-8 w-24 rounded-full bg-black/5" />
        ))}
      </div>

      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-44 rounded-2xl border border-black/6 bg-white" />
        ))}
      </div>
    </div>
  )
}
