import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function buildHref(basePath: string, page: number, query: Record<string, string | undefined>) {
  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value)
  }

  if (page > 1) params.set("page", String(page))

  const search = params.toString()
  return search ? `${basePath}?${search}` : basePath
}

export function DashboardPagination({
  page,
  pages,
  basePath,
  query = {},
}: {
  page: number
  pages: number
  basePath: string
  query?: Record<string, string | undefined>
}) {
  if (pages <= 1) return null

  const windowStart = Math.max(1, Math.min(page - 2, pages - 4))
  const windowEnd = Math.min(pages, windowStart + 4)
  const numbers = Array.from({ length: windowEnd - windowStart + 1 }, (_, index) => windowStart + index)

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted-foreground">
        Page {page} of {pages}
      </p>

      <div className="flex items-center gap-1">
        {page > 1 ? (
          <Link
            href={buildHref(basePath, page - 1, query)}
            aria-label="Previous page"
            className={buttonVariants({
              variant: "outline",
              size: "icon-sm",
              className: "rounded-lg",
            })}
          >
            <ChevronLeft className="size-4" />
          </Link>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-sm" }),
              "pointer-events-none rounded-lg opacity-40",
            )}
          >
            <ChevronLeft className="size-4" />
          </span>
        )}

        {numbers.map((number) =>
          number === page ? (
            <span
              key={number}
              aria-current="page"
              className={cn(
                buttonVariants({ size: "icon-sm" }),
                "pointer-events-none rounded-lg font-semibold",
              )}
            >
              {number}
            </span>
          ) : (
            <Link
              key={number}
              href={buildHref(basePath, number, query)}
              className={buttonVariants({
                variant: "outline",
                size: "icon-sm",
                className: "rounded-lg",
              })}
            >
              {number}
            </Link>
          ),
        )}

        {page < pages ? (
          <Link
            href={buildHref(basePath, page + 1, query)}
            aria-label="Next page"
            className={buttonVariants({
              variant: "outline",
              size: "icon-sm",
              className: "rounded-lg",
            })}
          >
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-sm" }),
              "pointer-events-none rounded-lg opacity-40",
            )}
          >
            <ChevronRight className="size-4" />
          </span>
        )}
      </div>
    </nav>
  )
}
