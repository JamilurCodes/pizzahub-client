export default function MenuLoading() {
  return (
    <section className="mx-auto w-full max-w-370 animate-pulse px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
      <div className="h-3 w-36 rounded bg-black/10" />
      <div className="mt-4 h-11 w-72 max-w-full rounded bg-black/10" />
      <div className="mt-3 h-4 w-full max-w-xl rounded bg-black/10" />
      <div className="mt-9 grid gap-3 rounded-2xl border border-black/6 bg-white p-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-11 rounded-xl bg-black/5" />)}
      </div>
      <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-2xl border border-black/6 bg-white">
            <div className="aspect-[4/3] bg-black/5" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-24 rounded bg-black/10" />
              <div className="h-5 w-3/4 rounded bg-black/10" />
              <div className="h-4 w-full rounded bg-black/5" />
              <div className="h-10 rounded-xl bg-black/5" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
