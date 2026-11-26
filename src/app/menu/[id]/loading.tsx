export default function MenuDetailsLoading() {
  return (
    <div className="mx-auto w-full max-w-370 animate-pulse flex-1 px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
      <div className="h-4 w-28 rounded bg-black/10" />
      <div className="mt-7 grid gap-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)] lg:gap-12">
        <div className="aspect-[5/4] rounded-3xl bg-black/5" />
        <div className="space-y-5">
          <div className="h-3 w-28 rounded bg-black/10" />
          <div className="h-10 w-3/4 rounded bg-black/10" />
          <div className="h-7 w-28 rounded bg-black/10" />
          <div className="h-20 rounded bg-black/5" />
          <div className="h-28 rounded-2xl bg-black/5" />
          <div className="h-72 rounded-2xl bg-black/5" />
        </div>
      </div>
    </div>
  );
}
