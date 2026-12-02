export default function ProfileLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-3 w-32 rounded bg-black/8" />
        <div className="h-10 w-64 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-2xl rounded bg-black/5" />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="h-96 rounded-2xl border border-black/6 bg-white" />
        <div className="h-64 rounded-2xl border border-black/6 bg-white" />
      </div>
    </div>
  )
}
