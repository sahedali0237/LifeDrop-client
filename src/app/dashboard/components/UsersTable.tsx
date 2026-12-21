"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Users,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { UserActionsMenu, type ManagedUser } from "./UserActionsMenu";

const ROLE_STYLES: Record<string, string> = {
  admin: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  volunteer: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  donor: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
};

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  blocked: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
};

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20";

function TableSkeleton() {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4">
          <div className="size-9 rounded-full bg-muted" />
          <div className="h-4 flex-1 rounded bg-muted" />
          <div className="h-4 w-40 rounded bg-muted" />
          <div className="h-4 w-16 rounded bg-muted" />
          <div className="h-4 w-16 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

export function UsersTable() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const currentUser = session?.user as
    | { id?: string; role?: string; name?: string; email?: string }
    | undefined;
  const currentUserId = currentUser?.id;
  const currentUserRole = currentUser?.role;

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | "active" | "blocked">("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  // Redirect non-admin users away from this admin-only page
  useEffect(() => {
    if (sessionPending) return;
    if (!currentUser) {
      router.replace("/login");
      return;
    }
    if (currentUserRole !== "admin") {
      toast.error("Access denied: Admin only.");
      router.replace("/dashboard");
    }
  }, [sessionPending, currentUser, currentUserRole, router]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    if (sessionPending || currentUserRole !== "admin") return;
    setLoading(true);
    setError(null);
    try {
      const res = await dashboard.allUsers({
        page,
        limit,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      const body = res.data as {
        success?: boolean;
        message?: string;
        data?: {
          users?: ManagedUser[];
          total?: number;
          totalPages?: number;
        };
      };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to load users");
      }
      setUsers(body.data?.users ?? []);
      setTotal(body.data?.total ?? 0);
      setTotalPages(body.data?.totalPages ?? 1);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : "Failed to load users");
      setError(message);
      toast.error(message);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [sessionPending, currentUserRole, page, limit, search, statusFilter, reloadKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleUpdateStatus = async (
    user: ManagedUser,
    status: "active" | "blocked",
  ) => {
    setBusyId(user._id);
    try {
      const res = await dashboard.updateUserStatus(user._id, status);
      const body = res.data as { success?: boolean; message?: string };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to update user status");
      }
      toast.success(
        status === "blocked" ? "User blocked successfully" : "User unblocked successfully",
      );
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, status } : u)),
      );
      // Remove from list if the current filter no longer matches
      if (statusFilter && statusFilter !== status) {
        setReloadKey((k) => k + 1);
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : "Failed to update user status");
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateRole = async (
    user: ManagedUser,
    role: "volunteer" | "admin",
  ) => {
    setBusyId(user._id);
    try {
      const res = await dashboard.updateUserRole(user._id, role);
      const body = res.data as { success?: boolean; message?: string };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to update user role");
      }
      toast.success(
        role === "volunteer" ? "User promoted to volunteer" : "User promoted to admin",
      );
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, role } : u)),
      );
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : "Failed to update user role");
      toast.error(message);
    } finally {
      setBusyId(null);
    }
  };

  if (sessionPending || currentUserRole !== "admin") {
    return (
      <div className="space-y-4">
        <div className="h-9 w-40 animate-pulse rounded bg-muted" />
        <div className="rounded-lg border border-border bg-card">
          <TableSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">All Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage user roles and account status.
          </p>
        </div>
      </div>

      {/* Toolbar: search + status filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search users by name or email"
            className={cn(inputClass, "pl-9")}
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
          {(
            [
              { value: "", label: "All" },
              { value: "active", label: "Active" },
              { value: "blocked", label: "Blocked" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                setStatusFilter(option.value);
                setPage(1);
              }}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === option.value
                  ? "bg-pink-600 text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <span className="flex items-center gap-2">
            <XCircle className="size-4" />
            {error}
          </span>
          <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
            <RefreshCw className="mr-1 size-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <TableSkeleton />
        ) : users.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto mb-3 size-8 text-primary opacity-40" />
            <p className="font-medium text-foreground">No users found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {search || statusFilter
                ? "Try adjusting your search or filter."
                : "No registered users yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  <th className="p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    User
                  </th>
                  <th className="p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Email
                  </th>
                  <th className="p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Role
                  </th>
                  <th className="p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Account Status
                  </th>
                  <th className="p-3 text-right text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-b border-border last:border-0 hover:bg-muted/30"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt={user.name || "User avatar"}
                            width={32}
                            height={32}
                            className="size-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex size-8 items-center justify-center rounded-full bg-pink-100 text-xs font-semibold text-pink-700 dark:bg-pink-950 dark:text-pink-300">
                            {(user.name || user.email || "?")
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        )}
                        <span className="font-medium text-foreground">
                          {user.name || "Unknown"}
                        </span>
                        {user._id === currentUserId && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                          ROLE_STYLES[user.role || "donor"] || ROLE_STYLES.donor,
                        )}
                      >
                        {user.role || "donor"}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                          STATUS_STYLES[user.status || "active"] || STATUS_STYLES.active,
                        )}
                      >
                        {user.status || "active"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <UserActionsMenu
                        user={user}
                        isCurrentUser={user._id === currentUserId}
                        busy={busyId === user._id}
                        onUpdateStatus={handleUpdateStatus}
                        onUpdateRole={handleUpdateRole}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && users.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} users
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-3.5" />
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
