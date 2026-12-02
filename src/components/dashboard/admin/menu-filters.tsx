"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { MenuStatus } from "@/types/menu"

const statusOptions: Array<{ value: "" | MenuStatus; label: string }> = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "inactive", label: "Inactive" },
]

export function AdminMenuFilters({ search, status }: { search: string; status: string }) {
  const router = useRouter()
  const [term, setTerm] = useState(search)

  function push(next: { search?: string; status?: string }) {
    const params = new URLSearchParams()
    const nextSearch = next.search ?? search
    const nextStatus = next.status ?? status

    if (nextSearch) params.set("search", nextSearch)
    if (nextStatus) params.set("status", nextStatus)

    const queryString = params.toString()
    router.push(queryString ? `/dashboard/admin/menu?${queryString}` : "/dashboard/admin/menu")
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    push({ search: term.trim() })
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-black/6 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
      <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2" role="search">
        <label htmlFor="admin-menu-search" className="sr-only">
          Search menu items
        </label>
        <Input
          id="admin-menu-search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search by item name or location"
          className="h-10 flex-1 rounded-xl"
        />
        {term ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Clear search"
            onClick={() => {
              setTerm("")
              push({ search: "" })
            }}
          >
            <X className="size-4" />
          </Button>
        ) : null}
        <Button type="submit" className="h-10 rounded-xl px-4 text-sm font-semibold">
          <Search className="size-4" />
          Search
        </Button>
      </form>

      <div className="flex items-center gap-2">
        <label htmlFor="admin-menu-status" className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Status
        </label>
        <select
          id="admin-menu-status"
          value={status}
          onChange={(event) => push({ status: event.target.value })}
          className={cn(
            "h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none",
            "focus:border-brand focus:ring-3 focus:ring-brand/10",
          )}
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
