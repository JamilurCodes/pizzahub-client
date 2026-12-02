"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { DASHBOARD_ROLES, type DashboardRole } from "@/types/user"

const roleOptions: Array<{ value: "" | DashboardRole; label: string }> = [
  { value: "", label: "All roles" },
  ...DASHBOARD_ROLES.map((role) => ({
    value: role,
    label: role.charAt(0).toUpperCase() + role.slice(1),
  })),
]

export function AdminUserFilters({ search, role }: { search: string; role: string }) {
  const router = useRouter()
  const [term, setTerm] = useState(search)

  function push(next: { search?: string; role?: string }) {
    const params = new URLSearchParams()
    const nextSearch = next.search ?? search
    const nextRole = next.role ?? role

    if (nextSearch) params.set("search", nextSearch)
    if (nextRole) params.set("role", nextRole)

    const queryString = params.toString()
    router.push(queryString ? `/dashboard/admin/users?${queryString}` : "/dashboard/admin/users")
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    push({ search: term.trim() })
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-black/6 bg-white p-3 shadow-sm sm:flex-row sm:items-center">
      <form onSubmit={handleSubmit} className="flex flex-1 items-center gap-2" role="search">
        <label htmlFor="admin-user-search" className="sr-only">
          Search users
        </label>
        <Input
          id="admin-user-search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search by name or email"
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
        <label htmlFor="admin-user-role" className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Role
        </label>
        <select
          id="admin-user-role"
          value={role}
          onChange={(event) => push({ role: event.target.value })}
          className={cn(
            "h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none",
            "focus:border-brand focus:ring-3 focus:ring-brand/10",
          )}
        >
          {roleOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
