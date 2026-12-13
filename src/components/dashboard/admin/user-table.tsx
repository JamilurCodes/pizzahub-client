"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Ban, CircleCheck, LoaderCircle, UserCog } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { UserAvatar } from "@/components/user-avatar"
import { ApiError, apiFetch } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { AdminRoleUpdateResponse, AdminUser } from "@/types/admin"
import { DASHBOARD_ROLES, type DashboardRole } from "@/types/user"

const roleStyles: Record<DashboardRole, string> = {
  customer: "bg-black/6 text-foreground/70",
  vendor: "bg-brand/8 text-brand",
  admin: "bg-foreground text-background",
}

const roleLabels: Record<DashboardRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

function formatDate(value: string | null | undefined) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

export function AdminUserTable({
  users,
  currentUserId,
}: {
  users: AdminUser[]
  currentUserId: string
}) {
  const router = useRouter()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null)
  const [roleDraft, setRoleDraft] = useState<DashboardRole>("customer")

  async function toggleBlock(user: AdminUser) {
    setBusyId(user.id)

    try {
      await apiFetch(`/api/admin/users/${user.id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !user.isBlocked }),
      })

      toast.add({
        type: "success",
        title: user.isBlocked ? "User unblocked" : "User blocked",
        description: user.isBlocked
          ? `${user.name} can sign in and use PizzaHub again.`
          : `${user.name} can no longer access protected features.`,
      })

      setConfirmingId(null)
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not update this user",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setBusyId(null)
    }
  }

  async function updateRole(user: AdminUser) {
    setBusyId(user.id)

    try {
      const result = await apiFetch<AdminRoleUpdateResponse>(
        `/api/admin/users/${user.id}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role: roleDraft }),
        },
      )

      const deactivated =
        result.deactivatedItems > 0
          ? ` ${result.deactivatedItems} listed menu item${result.deactivatedItems === 1 ? "" : "s"} moved to inactive.`
          : ""

      toast.add({
        type: "success",
        title: "Role updated",
        description:
          result.role === "admin"
            ? `${user.name} is now an admin and can open the admin dashboard.`
            : result.previousRole === "admin"
              ? `${user.name} is now a ${result.role} and lost admin access.${deactivated}`
              : `${user.name} is now a ${result.role}.${deactivated}`,
      })

      setEditingRoleId(null)
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not change this role",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-black/6 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <caption className="sr-only">PizzaHub accounts</caption>
          <thead className="bg-black/3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Account</th>
              <th scope="col" className="px-4 py-3 font-semibold">Role</th>
              <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
              <th scope="col" className="px-4 py-3 font-semibold">Joined</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const busy = busyId === user.id
              const confirming = confirmingId === user.id
              const editingRole = editingRoleId === user.id
              const isSelf = user.id === currentUserId
              const isAdmin = user.role === "admin"
              const initialsName = user.businessName?.trim() || user.name

              return (
                <tr key={user.id} className="border-t border-black/6 align-top">
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-3">
                      <UserAvatar name={initialsName} image={user.image} className="mt-0.5 size-9" />
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-2 font-semibold text-foreground">
                          {user.name}
                          {isSelf ? (
                            <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-brand">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        {user.businessName ? (
                          <p className="truncate text-xs text-foreground/60">{user.businessName}</p>
                        ) : null}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-col items-start gap-2">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]",
                          roleStyles[user.role],
                        )}
                      >
                        {user.role}
                      </span>

                      {isSelf ? (
                        <span className="text-xs text-muted-foreground">
                          Cannot change your own role
                        </span>
                      ) : editingRole ? (
                        <div className="flex flex-wrap items-center gap-1">
                          <label htmlFor={`admin-role-${user.id}`} className="sr-only">
                            New role for {user.name}
                          </label>
                          <select
                            id={`admin-role-${user.id}`}
                            value={roleDraft}
                            disabled={busy}
                            onChange={(event) =>
                              setRoleDraft(event.target.value as DashboardRole)
                            }
                            className={cn(
                              "h-7 rounded-lg border border-input bg-background px-2 text-xs outline-none",
                              "focus:border-brand focus:ring-3 focus:ring-brand/10",
                            )}
                          >
                            {DASHBOARD_ROLES.map((role) => (
                              <option key={role} value={role}>
                                {roleLabels[role]}
                              </option>
                            ))}
                          </select>
                          <Button
                            type="button"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy || roleDraft === user.role}
                            onClick={() => updateRole(user)}
                          >
                            {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : null}
                            Save
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => setEditingRoleId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="rounded-lg"
                          onClick={() => {
                            setRoleDraft(user.role)
                            setEditingRoleId(user.id)
                            setConfirmingId(null)
                          }}
                        >
                          <UserCog className="size-3.5" />
                          Change role
                        </Button>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    {user.role === "vendor" ? (
                      <div>
                        <p className="font-medium capitalize text-foreground">{user.subscriptionPlan}</p>
                        {user.subscriptionPlan === "premium" && user.subscriptionExpiresAt ? (
                          <p className="text-xs text-muted-foreground">
                            until {formatDate(user.subscriptionExpiresAt)}
                          </p>
                        ) : null}
                        {user.subscriptionPlan !== "premium" && user.subscriptionExpiresAt ? (
                          <p className="text-xs text-muted-foreground">
                            ended {formatDate(user.subscriptionExpiresAt)}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-col items-end gap-2">
                      {user.isBlocked ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-red-800">
                          Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-green-800">
                          Active
                        </span>
                      )}

                      {isSelf || isAdmin ? (
                        <span className="text-xs text-muted-foreground">
                          {isSelf ? "Cannot block yourself" : "Admins cannot be blocked"}
                        </span>
                      ) : confirming ? (
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant={user.isBlocked ? "default" : "destructive"}
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => toggleBlock(user)}
                          >
                            {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : null}
                            {user.isBlocked ? "Unblock" : "Block"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => setConfirmingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="rounded-lg"
                          onClick={() => {
                            setConfirmingId(user.id)
                            setEditingRoleId(null)
                          }}
                        >
                          {user.isBlocked ? <CircleCheck className="size-3.5" /> : <Ban className="size-3.5" />}
                          {user.isBlocked ? "Unblock" : "Block"}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
