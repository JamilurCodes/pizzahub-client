import type { Metadata } from "next";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";
import { MenuCard } from "@/components/menu/menu-card";
import { publicApiFetch, ApiError } from "@/lib/api";
import { MENU_CATEGORIES, type MenuCategory, type MenuListResponse } from "@/types/menu";

export const metadata: Metadata = {
  title: "Browse the menu",
  description:
    "Search wood-fired pizza by name, narrow the menu by category or location and sort by price to find your next favourite.",
  alternates: { canonical: "/menu" },
};

type SearchParams = Promise<{
  search?: string | string[];
  category?: string | string[];
  location?: string | string[];
  sort?: string | string[];
  page?: string | string[];
}>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function makePageHref(page: number, filters: {
  search: string;
  category: string;
  location: string;
  sort: string;
}) {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);
  if (filters.location) params.set("location", filters.location);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  params.set("page", String(page));
  return `/menu?${params.toString()}`;
}

export default async function MenuPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const search = (first(raw.search) ?? "").trim().slice(0, 80);
  const rawCategory = first(raw.category) ?? "";
  const category = MENU_CATEGORIES.includes(rawCategory as MenuCategory) ? rawCategory : "";
  const location = (first(raw.location) ?? "").trim().slice(0, 80);
  const rawSort = first(raw.sort) ?? "newest";
  const sort = ["newest", "price_asc", "price_desc"].includes(rawSort) ? rawSort : "newest";
  const requestedPage = Number(first(raw.page) ?? "1");
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

  const query = new URLSearchParams({ page: String(page), limit: "12", sort });
  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (location) query.set("location", location);

  let result: MenuListResponse | null = null;
  let errorMessage = "";

  try {
    result = await publicApiFetch<MenuListResponse>(`/api/menu?${query.toString()}`);
  } catch (error) {
    errorMessage = error instanceof ApiError
      ? error.message
      : "We could not connect to the menu service. Please try again.";
  }

  const filters = { search, category, location, sort };

  return (
    <section className="mx-auto w-full max-w-370 px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Made by local kitchens</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.045em] text-foreground sm:text-5xl">Explore the menu</h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Find your next favourite. Search by name, narrow the menu by category or location, and sort by price.
        </p>
      </div>

      <form action="/menu" method="GET" className="mt-9 grid gap-3 rounded-2xl border border-black/6 bg-card p-4 shadow-sm md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_minmax(170px,1fr)_minmax(170px,1fr)_minmax(160px,1fr)_auto] xl:items-end">
        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-foreground/75">Search pizzas</span>
          <span className="relative block">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              name="search"
              defaultValue={search}
              placeholder="Try Margherita..."
              className="h-11 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm outline-none transition focus:border-brand focus:ring-3 focus:ring-brand/10"
            />
          </span>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-foreground/75">Category</span>
          <select name="category" defaultValue={category} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-3 focus:ring-brand/10">
            <option value="">All categories</option>
            {MENU_CATEGORIES.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-foreground/75">Location</span>
          <input
            type="search"
            name="location"
            defaultValue={location}
            placeholder="Area or city"
            className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-3 focus:ring-brand/10"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold text-foreground/75">Sort by</span>
          <select name="sort" defaultValue={sort} className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-brand focus:ring-3 focus:ring-brand/10">
            <option value="newest">Recently added</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </label>

        <div className="flex gap-2 xl:pb-0">
          <button type="submit" className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-dark">
            <SlidersHorizontal className="size-4" /> Apply
          </button>
          <Link href="/menu" className="inline-flex h-11 items-center justify-center rounded-xl border border-black/10 px-4 text-sm font-semibold text-foreground/75 transition hover:bg-black/3">Reset</Link>
        </div>
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {result ? <><span className="font-semibold text-foreground">{result.pagination.total}</span> menu item{result.pagination.total === 1 ? "" : "s"} found</> : "Menu results"}
        </p>
        {(search || category || location) && (
          <p className="text-xs text-muted-foreground">Filtered results · <Link href="/menu" className="font-semibold text-brand hover:underline">Clear filters</Link></p>
        )}
      </div>

      {errorMessage ? (
        <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-8 text-center">
          <p className="font-semibold text-red-900">Menu temporarily unavailable</p>
          <p className="mt-2 text-sm text-red-800">{errorMessage}</p>
          <Link href="/menu" className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline">Try again</Link>
        </div>
      ) : result?.items.length ? (
        <>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.items.map((item) => <MenuCard key={item.id} item={item} />)}
          </div>

          {result.pagination.pages > 1 && (
            <nav aria-label="Menu pagination" className="mt-10 flex items-center justify-center gap-3">
              {page > 1 ? (
                <Link href={makePageHref(page - 1, filters)} className="rounded-xl border border-black/10 px-4 py-2.5 text-sm font-semibold hover:bg-card">Previous</Link>
              ) : (
                <span className="rounded-xl border border-black/5 px-4 py-2.5 text-sm text-muted-foreground/50">Previous</span>
              )}
              <span className="text-sm text-muted-foreground">Page {result.pagination.page} of {result.pagination.pages}</span>
              {page < result.pagination.pages ? (
                <Link href={makePageHref(page + 1, filters)} className="rounded-xl border border-black/10 px-4 py-2.5 text-sm font-semibold hover:bg-card">Next</Link>
              ) : (
                <span className="rounded-xl border border-black/5 px-4 py-2.5 text-sm text-muted-foreground/50">Next</span>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-black/15 bg-card/70 px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-foreground">No pizzas found</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try another search or clear one of your filters.</p>
          <Link href="/menu" className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline">View the full menu</Link>
        </div>
      )}
    </section>
  );
}
