export default function AdminUsersLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-3">
        <div className="h-3 w-32 rounded bg-black/8" />
        <div className="h-10 w-56 max-w-full rounded bg-black/8" />
        <div className="h-4 w-full max-w-2xl rounded bg-black/5" />
      </div>

      <div className="h-16 rounded-2xl border border-black/6 bg-white" />
      <div className="h-8 w-40 rounded bg-black/5" />
      <div className="h-80 rounded-2xl border border-black/6 bg-white" />
    </div>
  )
}
