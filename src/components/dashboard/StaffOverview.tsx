"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";

type Role = "admin" | "volunteer";

interface SessionUser {
  name?: string;
  email?: string;
  role?: Role;
  avatar?: string;
  image?: string | null;
}

interface StatusCount {
  [key: string]: number;
}

interface OverviewData {
  totals: {
    totalRequests: number;
    statusCounts: StatusCount;
  };
  weeklyCounts: Array<{
    dayOfWeek: string; // "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"
    count: number;
    date: string; // ISO date string for the Monday of that week
  }>;
  totalFundingBDT: number;
  totalFundingUSD: number;
}

interface DashboardRequest {
  _id?: string;
  recipientName: string;
  hospitalName?: string;
  donationDate: string;
  createdAt?: string;
  donationTime?: string;
  bloodGroup: string;
  status: string;
}

/* ------------------------------------------------------------------ */
/* StaffOverview component                                               */
/* ------------------------------------------------------------------ */

export default function StaffOverview() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as SessionUser | undefined;
  const hasUser = !!user;
  const userRole: Role = user?.role ?? "admin";

  const userName = user?.name;
  const userRoleDisplay = user?.role as Role | undefined;
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<OverviewData | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [requests, setRequests] = useState<DashboardRequest[]>([]);

  useEffect(() => {
    if (!hasUser) return;
    let cancelled = false;

    async function loadData() {
      try {
        // Fetch overview data from the API (admin/volunteer only)
        // Uses the API client which automatically attaches JWT Bearer token
        let overviewBody: {
          success?: boolean;
          data?: OverviewData;
          message?: string;
        } | null = null;
        try {
          const res = await dashboard.overview();
          overviewBody = res.data as {
            success?: boolean;
            data?: OverviewData;
            message?: string;
          };
        } catch (err) {
          console.error("Failed to load overview data:", err);
          setError("Failed to load overview data");
        }

        if (cancelled) return;

        if (overviewBody?.success && overviewBody.data) {
          setData(overviewBody.data as OverviewData);
        } else {
          setError(overviewBody?.message || "Failed to load overview data");
        }

        // Fetch requests (with status filter) from the API
        const filters: { status?: string } = {};
        if (statusFilter !== "all") {
          filters.status = statusFilter;
        }
        const mres = await dashboard.allRequests(filters);
        const requestsBody = mres.data as {
          success?: boolean;
          data?: { requests: DashboardRequest[]; total?: number };
        };

        if (cancelled) return;

        if (requestsBody?.success && requestsBody.data) {
          setRequests(requestsBody.data.requests);
        }
      } catch (err: unknown) {
        console.error("Failed to load dashboard data:", err);
        setError("Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }

      return () => {
        cancelled = true;
      };
    }

    loadData();
  }, [hasUser, userRole, statusFilter]);

  const canDelete = userRole === "admin";

  if (isPending) {
    return <div className="min-h-screen p-4 sm:p-6">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        <div className="mb-6 flex items-center gap-3">
          {user.avatar ? (
            <Image
              src={user.avatar}
              alt={user.name || "User"}
              width={40}
              height={40}
              unoptimized
              className="size-10 rounded-full object-cover"
            />
          ) : (
            <User className="size-10 rounded-full" aria-hidden="true" />
          )}
          <div>
            <p className="font-medium text-lg text-foreground">
              Welcome back, {userName || "Staff Member"}
            </p>
            {userRoleDisplay && (
              <p className="text-xs text-muted-foreground/60">
                Role: {userRoleDisplay}
              </p>
            )}
          </div>
        </div>

        {/* Status filter */}
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-card/10 active:bg-card/10",
              statusFilter === "all" ? "bg-primary/20 text-primary" : "",
            )}
            onClick={() => setStatusFilter("all")}
          >
            All
          </button>
          {["pending", "inprogress", "done", "canceled"].map((status) => (
            <button
              key={status}
              type="button"
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-card/10 active:bg-card/10",
                statusFilter === status ? "bg-primary/20 text-primary" : "",
              )}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Overview stats cards */}
        {data ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            {data.totalFundingBDT > 0 && (
              <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
                <p className="font-medium text-sm text-foreground">
                  Total Successful Funding (BDT)
                </p>
                <p className="font-4xl font-bold text-purple-600">
                  {data.totalFundingBDT.toLocaleString()} BDT
                </p>
                <p className="text-xs text-muted-foreground/60">
                  from successful payments only
                </p>
              </div>
            )}

            {data.totalFundingUSD > 0 && (
              <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
                <p className="font-medium text-sm text-foreground">
                  Total Successful Funding (USD)
                </p>
                <p className="font-4xl font-bold text-purple-600">
                  {data.totalFundingUSD.toLocaleString()} USD
                </p>
                <p className="text-xs text-muted-foreground/60">
                  from successful payments only
                </p>
              </div>
            )}

            <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
              <p className="font-medium text-sm text-foreground">
                Total Requests
              </p>
              <p className="font-4xl font-bold text-green-600">
                {data.totals.totalRequests.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground/60">overall</p>
            </div>

            {data.totals.statusCounts.inprogress > 0 && (
              <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
                <p className="font-medium text-sm text-foreground">
                  In Progress
                </p>
                <p className="font-4xl font-bold text-red-600">
                  {data.totals.statusCounts.inprogress}
                </p>
              </div>
            )}

            {data.totals.statusCounts.done > 0 && (
              <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
                <p className="font-medium text-sm text-foreground">Done</p>
                <p className="font-4xl font-bold text-green-600">
                  {data.totals.statusCounts.done}
                </p>
              </div>
            )}

            {data.totals.statusCounts.pending > 0 && (
              <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
                <p className="font-medium text-sm text-foreground">Pending</p>
                <p className="font-4xl font-bold text-pink-600">
                  {data.totals.statusCounts.pending}
                </p>
              </div>
            )}

            {data.totals.statusCounts.canceled > 0 && (
              <div className="rounded-lg bg-card border border-card p-4 sm:p-6">
                <p className="font-medium text-sm text-foreground">Canceled</p>
                <p className="font-4xl font-bold text-gray-600">
                  {data.totals.statusCounts.canceled}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 p-6 sm:p-8 rounded-lg bg-muted/50 text-center">
            <p className="text-muted-foreground/60">Loading overview data...</p>
          </div>
        )}

        {/* Weekly counts */}
        {data && data.weeklyCounts.length > 0 && (
          <div className="mb-6">
            <h2 className="font-semibold text-xl text-foreground">
              Requests by Day of Week (Asia/Dhaka Time)
            </h2>
            <div className="grid grid-cols-7 gap-2">
              {data.weeklyCounts.map((week) => (
                <div
                  key={week.dayOfWeek}
                  className="rounded-lg bg-card border border-card p-2 text-center text-sm"
                >
                  <span className="font-medium text-foreground">
                    {week.dayOfWeek}
                  </span>
                  <div
                    className={`h-4 rounded-full bg-primary/30`}
                    style={{
                      width: `${week.count > 0 ? (week.count / Math.max(data.totals.totalRequests, 1)) * 100 : 0}%`,
                    }}
                  >
                    <span className="text-xs text-muted-foreground">
                      {week.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Requests table */}
        {requests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full rounded-lg border border-card">
              <thead>
                <tr className="border-b border-card">
                  <th
                    key="recipient"
                    className="p-3 text-left font-medium text-foreground"
                  >
                    Recipient
                  </th>
                  <th
                    key="bloodGroup"
                    className="p-3 text-left font-medium text-foreground"
                  >
                    Blood Group
                  </th>
                  <th
                    key="status"
                    className="p-3 text-left font-medium text-foreground"
                  >
                    Status
                  </th>
                  <th
                    key="created"
                    className="p-3 text-left font-medium text-foreground"
                  >
                    Created
                  </th>
                  <th
                    key="actions"
                    className="p-3 text-left font-medium text-foreground"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req, index) => (
                  <div
                    key={req._id ?? index}
                    className="rounded-lg border border-card bg-card p-4 sm:p-6 transition-colors duration-200 hover:bg-accent/50"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="font-medium text-sm text-foreground">
                          {req.recipientName}
                        </p>
                        {req.hospitalName && (
                          <div className="text-xs text-muted-foreground/60">
                            {req.hospitalName}
                          </div>
                        )}
                      </div>

                      <div className="sm:text-right">
                        <p className="font-medium text-sm text-foreground">
                          {new Date(req.donationDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Created:{" "}
                          {req.createdAt
                            ? new Date(req.createdAt).toLocaleDateString()
                            : "Unknown date"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.donationTime}
                        </p>
                      </div>

                      <div>
                        <p className="font-medium text-sm text-foreground">
                          {req.bloodGroup}
                        </p>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                            STATUS_STYLES[req.status] ?? DEFAULT_STATUS_STYLE,
                          )}
                        >
                          {req.status}
                        </span>
                      </div>

                      <div className="sm:col-span-2 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                          onClick={() =>
                            toast.info("Status updated to pending")
                          }
                        >
                          Pending
                        </button>
                        <button
                          type="button"
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                          onClick={() =>
                            toast.info("Status updated to inprogress")
                          }
                        >
                          In Progress
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent danger"
                            onClick={() => {
                              if (
                                confirm(
                                  "Are you sure you want to delete this request?",
                                )
                              ) {
                                toast.info("Request deleted");
                              }
                            }}
                          >
                            Delete
                          </button>
                        )}
                        <button
                          type="button"
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                          onClick={() => toast.info("View request details")}
                        >
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 p-6 sm:p-8 rounded-lg bg-muted/50 text-center">
            <CheckCircle
              className="size-8 mx-auto mb-3 text-primary opacity-50"
              aria-hidden="true"
            />
            <p className="text-muted-foreground/60">No requests found.</p>
          </div>
        )}
      </main>
    </div>
  );
}

/* STATUS STYLES */
const STATUS_STYLES: Record<string, string> = {
  pending: "bg-pink-100 text-pink-700",
  inprogress: "bg-red-100 text-red-800",
  done: "bg-green-100 text-green-700",
  canceled: "bg-gray-100 text-gray-700",
};
const DEFAULT_STATUS_STYLE = "bg-gray-100 text-gray-700";