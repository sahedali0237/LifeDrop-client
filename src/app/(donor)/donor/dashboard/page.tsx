"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Droplet,
  HandCoins,
  Inbox,
  Plus,
  TriangleAlert,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { RecentDonationRequests } from "@/components/dashboard/RecentDonationRequests";
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert";
import { dashboard } from "@/lib/api/client";

/* -------------------------------------------------------------------------- */
/*  Config                                                                    */
/* -------------------------------------------------------------------------- */

// Adjust these to match your real routes.
const ROUTES = {
  myRequests: "/dashboard/my-donation-requests",
  createRequest: "/dashboard/create-donation-request",
  requestDetails: "/dashboard/donation-requests",
  allRequests: "/dashboard/all-blood-donation-request",
  allUsers: "/dashboard/all-users",
};

const STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  inprogress:
    "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  done: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300",
  canceled: "bg-muted text-muted-foreground",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Completed",
  canceled: "Canceled",
};

const ROLE_STYLES: Record<string, string> = {
  admin:
    "bg-purple-100 text-purple-800 dark:bg-purple-500/15 dark:text-purple-300",
  volunteer: "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  donor: "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
};

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type Role = "donor" | "volunteer" | "admin";

interface DashboardUser {
  name?: string;
  email?: string;
  role?: string;
}

interface DonationRequest {
  _id?: string;
  recipientName?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  donationDate?: string;
  donationTime?: string;
  createdAt?: string;
  bloodGroup?: string;
  status?: string;
}

interface AppUser {
  _id?: string;
  name?: string;
  email?: string;
  avatar?: string;
  role?: string;
  status?: string;
}

interface DonorSummary {
  total?: number;
  pending?: number;
  inprogress?: number;
  done?: number;
  requests?: DonationRequest[];
}

interface FundingStats {
  total?: number;
  currency?: string;
  totalContributors?: number;
  transactions?: number;
}

interface DashboardData {
  donorSummary?: DonorSummary;
  allRequests?: DonationRequest[];
  allUsers?: AppUser[];
  fundingStats?: FundingStats;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const num = (value: unknown) => (typeof value === "number" ? value : 0);
const fmt = (value: unknown) => num(value).toLocaleString();

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name?: string, email?: string) {
  const source = (name || email || "?").trim();
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

// Returns the payload of a successful API call, otherwise undefined.
function unwrap<T>(result: PromiseSettledResult<unknown>): T | undefined {
  if (result.status !== "fulfilled") return undefined;

  const value = result.value as {
    data?: { success?: boolean; data?: unknown };
  } | null;

  return value?.data?.success ? (value.data.data as T) : undefined;
}

/* -------------------------------------------------------------------------- */
/*  Shared UI                                                                 */
/* -------------------------------------------------------------------------- */

function PageHeader({ role, action }: { role: Role; action?: ReactNode }) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
            ROLE_STYLES[role],
          )}
        >
          {role}
        </span>
        <p className="text-sm text-muted-foreground">
          {role === "donor" &&
            "Track your blood donation requests and their progress."}
          {role === "volunteer" &&
            "See every open request and how funding is going."}
          {role === "admin" && "A snapshot of users, requests and funding."}
        </p>
      </div>
      {action}
    </header>
  );
}

function StatGrid({
  children,
  columns = 4,
}: {
  children: ReactNode;
  columns?: 3 | 4;
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
      )}
    >
      {children}
    </dl>
  );
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  accent?: boolean;
}) {
  return (
    <div className="bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <Icon
          className={cn(
            "size-4",
            accent ? "text-red-600 dark:text-red-400" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
      </div>
      <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </dd>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function StatusBadge({ status }: { status?: string }) {
  const key = (status || "").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        STATUS_STYLES[key] || "bg-muted text-muted-foreground",
      )}
    >
      {STATUS_LABELS[key] || status || "Unknown"}
    </span>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <Icon className="size-6 text-muted-foreground" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-foreground">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm dark:border-red-500/30 dark:bg-red-500/10 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert
          className="mt-0.5 size-4 shrink-0 text-red-600 dark:text-red-400"
          aria-hidden="true"
        />
        <p className="text-red-800 dark:text-red-200">
          Some dashboard data didn&apos;t load. Check your connection and try
          again.
        </p>
      </div>
      <button
        onClick={onRetry}
        className="self-start rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:border-red-500/40 dark:text-red-200 dark:hover:bg-red-500/20 sm:self-auto"
      >
        Try again
      </button>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div
      className="space-y-6 p-4 sm:p-6"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <div className="space-y-2">
        <div className="h-7 w-64 animate-pulse rounded bg-muted" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse bg-card" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Donor                                                                     */
/* -------------------------------------------------------------------------- */

function DonorDashboard({ data }: { data: DashboardData }) {
  const summary = data.donorSummary;
  const total = num(summary?.total);
  const inProgress = num(summary?.inprogress);
  const done = num(summary?.done);
  const pending = summary?.pending ?? Math.max(total - inProgress - done, 0);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <PageHeader
        role="donor"
        action={
          <Link
            href={ROUTES.createRequest}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            New donation request
          </Link>
        }
      />

      <ProfileCompletionAlert />

      <StatGrid>
        <Stat label="My requests" value={fmt(total)} icon={Droplet} accent />
        <Stat label="Pending" value={fmt(pending)} icon={Inbox} />
        <Stat label="In progress" value={fmt(inProgress)} icon={HandCoins} />
        <Stat label="Completed" value={fmt(done)} icon={Users} />
      </StatGrid>

      <RecentDonationRequests limit={3} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Volunteer                                                                 */
/* -------------------------------------------------------------------------- */

function RequestRow({ request }: { request: DonationRequest }) {
  const location = [request.recipientDistrict, request.recipientUpazila]
    .filter(Boolean)
    .join(", ");
  const when = [formatDate(request.donationDate), request.donationTime]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className="grid items-center gap-3 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_auto_auto]">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-sm font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
          {request.bloodGroup || "?"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {request.recipientName || "Unnamed recipient"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {location || "Location not provided"}
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-foreground">{when}</p>
        <p className="text-xs text-muted-foreground">
          Created {formatDate(request.createdAt)}
        </p>
      </div>

      <div>
        <StatusBadge status={request.status} />
      </div>

      <div className="flex gap-1 md:justify-end">
        {request._id && (
          <>
            <Link
              href={`${ROUTES.requestDetails}/${request._id}`}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View
            </Link>
            <Link
              href={`${ROUTES.requestDetails}/${request._id}/edit`}
              className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Edit
            </Link>
          </>
        )}
      </div>
    </li>
  );
}

function FundingStats({
  stats,
  columns,
}: {
  stats?: FundingStats;
  columns?: 3 | 4;
}) {
  if (!stats) return null;
  return (
    <>
      <Stat
        label="Total funding"
        value={fmt(stats.total)}
        hint={stats.currency}
        icon={Wallet}
        accent
      />
      <Stat
        label="Contributors"
        value={fmt(stats.totalContributors)}
        icon={Users}
      />
      <Stat
        label="Transactions"
        value={fmt(stats.transactions)}
        icon={HandCoins}
      />
    </>
  );
}

function VolunteerDashboard({ data }: { data: DashboardData }) {
  const requests = data.allRequests ?? [];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <PageHeader role="volunteer" />

      {data.fundingStats && (
        <StatGrid columns={3}>
          <FundingStats stats={data.fundingStats} />
        </StatGrid>
      )}

      <Section title="All blood donation requests">
        {requests.length > 0 ? (
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {requests.map((request, index) => (
              <RequestRow key={request._id || index} request={request} />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={Inbox}
            title="No donation requests yet"
            description="New requests from donors will show up here."
          />
        )}
      </Section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Admin                                                                     */
/* -------------------------------------------------------------------------- */

const USER_PREVIEW_LIMIT = 10;

function AdminDashboard({ data }: { data: DashboardData }) {
  const users = data.allUsers ?? [];
  const activeUsers = users.filter((u) => u.status === "active").length;
  const visibleUsers = users.slice(0, USER_PREVIEW_LIMIT);

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <PageHeader role="admin" />

      <ProfileCompletionAlert />

      <StatGrid>
        <Stat
          label="Total users"
          value={fmt(users.length)}
          hint={`${fmt(activeUsers)} active`}
          icon={Users}
        />
        <Stat
          label="Donation requests"
          value={fmt(data.allRequests?.length)}
          icon={Droplet}
          accent
        />
        <Stat
          label="Total funding"
          value={fmt(data.fundingStats?.total)}
          hint={data.fundingStats?.currency}
          icon={Wallet}
        />
        <Stat
          label="Contributors"
          value={fmt(data.fundingStats?.totalContributors)}
          icon={HandCoins}
        />
      </StatGrid>

      <Section
        title="Users"
        action={
          users.length > USER_PREVIEW_LIMIT && (
            <Link
              href={ROUTES.allUsers}
              className="text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View all {users.length.toLocaleString()}
            </Link>
          )
        }
      >
        {visibleUsers.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-medium">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Role
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleUsers.map((u, index) => (
                  <tr key={u._id || index}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={u.avatar}
                            alt=""
                            className="size-8 rounded-full object-cover"
                          />
                        ) : (
                          <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                            {initials(u.name, u.email)}
                          </span>
                        )}
                        <span className="font-medium text-foreground">
                          {u.name || "Unnamed user"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                          ROLE_STYLES[u.role || ""] ||
                            "bg-muted text-muted-foreground",
                        )}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                          u.status === "active"
                            ? "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300"
                            : "bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300",
                        )}
                      >
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Users} title="No users found" />
        )}
      </Section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Dashboard() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as (DashboardUser & { role?: string }) | undefined;
  const role = user?.role as Role | undefined;

  const [data, setData] = useState<DashboardData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!role) return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        if (role === "donor") {
          const [summary] = await Promise.allSettled([
            dashboard.donorSummary(),
          ]);
          const donorSummary = unwrap<DonorSummary>(summary);
          if (cancelled) return;
          setData({ donorSummary });
          // treat missing data as an error for the UI
          setError(!donorSummary ? 'Failed to load dashboard data' : null);
        } else if (role === "volunteer" || role === "admin") {
          const [requests, funding] = await Promise.allSettled([
            dashboard.allRequests(),
            dashboard.fundingStats(),
          ]);
          const requestsData = unwrap<{
            requests?: DonationRequest[];
            users?: AppUser[];
          }>(requests);
          const fundingStats = unwrap<FundingStats>(funding);
          if (cancelled) return;
          setData({
            allRequests: requestsData?.requests,
            allUsers: role === "admin" ? requestsData?.users : undefined,
            fundingStats,
          });
          setError(
            !requestsData || !fundingStats ? 'Failed to load dashboard data' : null,
          );
        }
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
        // If we get a 401 (signed out), redirect to login
        if (err && typeof err === 'object' && 'status' in err && err.status === 401) {
          // Sign out the user and redirect
          const router = useRouter();
          authClient.signOut().then(() => router.push('/sign-in')).catch(() => {
            router.push('/sign-in');
          });
        } else if (!cancelled) {
          setError('Failed to load dashboard data');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [role, reloadKey]);

  // Show skeleton while pending or loading
  if (isPending || loading) return <DashboardSkeleton />;
  if (!user || !role) return null;

  const retry = () => setReloadKey((key) => key + 1);

  return (
    <div>
      {error && (
        <div className="px-4 pt-4 sm:px-6 sm:pt-6">
          <ErrorState onRetry={retry} />
        </div>
      )}
      {role === "donor" && <DonorDashboard data={data} />}
      {role === "volunteer" && <VolunteerDashboard data={data} />}
      {role === "admin" && <AdminDashboard data={data} />}
    </div>
  );
}
