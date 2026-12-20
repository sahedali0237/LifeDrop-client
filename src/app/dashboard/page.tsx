"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, CheckCircle, Heart, InfoCircle } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StatsCard } from "@/components/layout/DashboardStats";
import { DashboardSkeleton } from "@/components/layout/DashboardSkeleton";
import { RecentDonationRequests } from "@/components/dashboard/RecentDonationRequests";
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type Role = "donor" | "volunteer" | "admin";

interface SessionUser {
  name?: string;
  email?: string;
  role?: Role;
  avatar?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface DonationRequest {
  _id?: string;
  requesterId?: string;
  requesterName?: string;
  requesterEmail?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string | Date;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  donorId?: string | null;
  donorName?: string;
  donorEmail?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface DonorSummary {
  total: number;
  inprogress: number;
  done: number;
  requests?: DonationRequest[];
}

interface FundingStats {
  total: number;
  currency: string;
  totalContributors?: number;
  transactions?: number;
}

interface AdminUser {
  _id?: string;
  avatar?: string;
  name?: string;
  email?: string;
  role?: string;
  status?: string;
}

interface AllRequestsPayload {
  requests: DonationRequest[];
  users?: AdminUser[];
}

interface DashboardData {
  donorSummary?: DonorSummary;
  allRequests?: DonationRequest[];
  allUsers?: AdminUser[];
  fundingStats?: FundingStats;
}

interface DashboardUser {
  name?: string;
  email?: string;
  role?: Role;
  avatar?: string;
}

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

// Status badge colors (kept as colored pills, readable in both themes)
const STATUS_STYLES: Record<string, string> = {
  pending: "bg-pink-100 text-pink-700",
  inprogress: "bg-red-100 text-red-800",
  done: "bg-green-100 text-green-700",
  canceled: "bg-gray-100 text-gray-700",
};

const DEFAULT_STATUS_STYLE = "bg-gray-100 text-gray-700";

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

function WelcomeMessage({ name }: { name?: string }) {
  if (!name) return null;

  return (
    <div className="mb-6 flex items-center gap-3">
      <User className="size-5 text-foreground" aria-hidden="true" />
      <div>
        <p className="font-medium text-lg text-foreground">
          Welcome back, {name}
        </p>
        <p className="text-sm text-muted-foreground">LifeDrop Dashboard</p>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
      <CheckCircle
        className="size-6 mx-auto mb-3 text-primary opacity-50"
        aria-hidden="true"
      />
      <p className="text-muted-foreground">{message}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Role-specific dashboards                                            */
/* ------------------------------------------------------------------ */

function DonorDashboard({
  data,
  user,
}: {
  data: DashboardData;
  user: DashboardUser;
}) {
  const { donorSummary } = data;
  const recentRequests = donorSummary?.requests?.slice(0, 3) ?? [];

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome section with avatar and profile status */}
      <div className="mb-6 flex items-center gap-3">
        {user.avatar ? (
          <Image
            src={user.avatar}
            alt={user.name || "Donor"}
            width={40}
            height={40}
            unoptimized
            className="size-6 rounded-full object-cover"
          />
        ) : (
          <User className="size-6 rounded-full" aria-hidden="true" />
        )}
        <div>
          <p className="font-medium text-lg text-foreground">
            Welcome back, {user.name || "Donor"}
          </p>
          <p className="text-sm text-muted-foreground">
            LifeDrop Dashboard
          </p>
        </div>
      </div>

      {/* Profile completion alert */}
      <ProfileCompletionAlert autoDismiss={false} />

      {/* Donation availability status */}
      <div className="mt-3 p-3 rounded-lg bg-card/50 border border-border">
        <div className="flex items-start gap-2">
          <InfoCircle
            className="size-4 flex-shrink-0 mt-0.5 text-pink-400"
            aria-hidden="true"
          />
          <div>
            <p className="font-medium text-sm text-pink-600">
              Available to request
            </p>
            {donorSummary?.inprogress > 0 && (
              <p className="text-xs text-pink-400/80">
                You have {donorSummary.inprogress} in progress
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Create Request Banner */}
      <div className="mt-4 rounded-lg bg-card border-border p-4 sm:p-6 mb-6">
        <div className="flex items-start gap-3">
          <Heart className="size-5 flex-shrink-0 mt-1 text-primary" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-medium text-sm text-foreground">
              Create a donation request to save lives
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Help patients in need by requesting blood donations from qualified
              donors
            </p>
          </div>
        </div>
      </div>

      {/* Recent Donation Requests section */}
      <RecentDonationRequests limit={3} />

      {/* Donation Statistics Cards */}
      {donorSummary && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mt-6">
          <StatsCard
            title="My Requests"
            value={donorSummary.total.toLocaleString()}
            bg="pink"
          />
          <StatsCard
            title="In Progress"
            value={donorSummary.inprogress.toLocaleString()}
            bg="purple"
          />
          <StatsCard
            title="Completed"
            value={donorSummary.done.toLocaleString()}
            bg="green"
          />
          <StatsCard
            title="Latest Requests"
            value={String(recentRequests.length)}
            bg="purple"
          />
        </div>
      )}

      {/* Donation Activity / History section */}
      {donorSummary && donorSummary.requests?.length > 0 ? (
        <div className="mt-6 space-y-4">
          <h2 className="font-semibold text-xl text-foreground">
            Donation History
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full rounded-lg border-border bg-card">
              <thead>
                <tr className="border-b border-border">
                  <th
                    key="recipient"
                    className="p-3 text-left font-medium text-sm text-foreground">
                    Recipient
                  </th>
                  <th
                    key="bloodGroup"
                    className="p-3 text-left font-medium text-sm text-foreground">
                    Blood Group
                  </th>
                  <th
                    key="status"
                    className="p-3 text-left font-medium text-sm text-foreground">
                    Status
                  </th>
                  <th
                    key="date"
                    className="p-3 text-left font-medium text-sm text-foreground">
                    Date
                  </th>
                  <th
                    key="actions"
                    className="p-3 text-left font-medium text-sm text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {donorSummary.requests.map((req, index) => (
                  <tr
                    key={req._id ?? index}
                    className="border-b border-border"
                  >
                    <td className="p-3 text-foreground">
                      <div className="font-medium">{req.recipientName}</div>
                      {req.hospitalName && (
                        <div className="text-xs text-muted-foreground/60">
                          {req.hospitalName}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                          STATUS_STYLES[req.status] ?? DEFAULT_STATUS_STYLE,
                        )}
                      >
                        {req.bloodGroup}
                      </span>
                    </td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                          STATUS_STYLES[req.status] ?? DEFAULT_STATUS_STYLE,
                        )}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <p className="text-sm text-foreground">
                        {new Date(req.donationDate).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-muted-foreground/60">
                        {req.donationTime}
                      </p>
                    </td>
                    <td className="p-3">
                      <div className="text-xs text-muted-foreground/60">View</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-6 p-6 sm:p-8 rounded-lg bg-muted/50 text-center">
          <CheckCircle
            className="size-8 mx-auto mb-3 text-primary opacity-50"
            aria-hidden="true"
          />
          <p className="text-muted-foreground/60">
            No donation history yet. Create your first donation request to get started.
          </p>
        </div>
      )}

      {/* Upcoming Appointments section */}
      <div className="mt-6 p-4 sm:p-6 rounded-lg bg-card/50 border border-border">
        <h2 className="font-medium text text-foreground mb-3">
          Upcoming Appointments
        </h2>
        <p className="text-sm text-muted-foreground">
          Appointment tracking is not currently available. Your donation requests
          and their statuses are shown above.
        </p>
      </div>
    </div>
  );
}

function VolunteerDashboard({
  data,
  user,
}: {
  data: DashboardData;
  user: DashboardUser;
}) {
  const { allRequests, fundingStats } = data;

  return (
    <div className="p-4 sm:p-6">
      <WelcomeMessage name={user.name} />

      {fundingStats && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <StatsCard
            title="Total Funding"
            value={fundingStats.total.toLocaleString()}
            subtitle={fundingStats.currency}
            bg="purple"
          />
          <StatsCard
            title="Total Contributors"
            value={(fundingStats.totalContributors ?? 0).toLocaleString()}
            bg="blue"
          />
          <StatsCard
            title="Transactions"
            value={String(fundingStats.transactions ?? 0)}
            bg="green"
          />
        </div>
      )}

      {allRequests && allRequests.length > 0 ? (
        <div className="space-y-4">
          <h2 className="font-semibold text-xl text-foreground">
            All Blood Donation Requests
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allRequests.map((req, index) => (
              <div
                key={req._id ?? index}
                className="rounded-lg border border-border bg-card p-4 sm:p-6 transition-colors duration-200 hover:bg-accent/50"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <p className="font-medium text-sm text-foreground">
                      {req.recipientName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {req.recipientDistrict} {req.recipientUpazila}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="font-medium text-sm text-foreground">
                      {new Date(req.donationDate).toLocaleDateString()}{" "}
                      {req.donationTime}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created:{" "}
                      {req.createdAt
                        ? new Date(req.createdAt).toLocaleDateString()
                        : "Unknown date"}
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
                      onClick={() => toast.info("View request details")}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
                      onClick={() => toast.info("Edit request")}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState message="No donation requests found." />
      )}
    </div>
  );
}

function AdminDashboard({
  data,
  user,
}: {
  data: DashboardData;
  user: DashboardUser;
}) {
  const { allUsers, fundingStats } = data;

  return (
    <div className="p-4 sm:p-6">
      <WelcomeMessage name={user.name} />

      <ProfileCompletionAlert autoDismiss={false} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 my-6">
        {fundingStats && (
          <StatsCard
            title="Total Funding"
            value={fundingStats.total.toLocaleString()}
            subtitle={fundingStats.currency}
            bg="purple"
          />
        )}
        <StatsCard
          title="Total Users"
          value={String(allUsers?.length ?? 0)}
          bg="blue"
        />
      </div>

      {allUsers && allUsers.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                {["Name", "Email", "Role", "Status"].map((heading) => (
                  <th
                    key={heading}
                    className="p-3 text-left font-medium text-sm text-foreground"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allUsers.map((u, index) => (
                <tr key={u._id ?? index} className="border-b border-border">
                  <td className="p-3 text-foreground">
                    <div className="flex items-center gap-2">
                      {u.avatar ? (
                        <Image
                          src={u.avatar}
                          alt=""
                          width={16}
                          height={16}
                          unoptimized
                          className="size-4 rounded-full object-cover"
                        />
                      ) : (
                        <User className="size-4" aria-hidden="true" />
                      )}
                      <span>{u.name}</span>
                    </div>
                  </td>
                  <td className="p-3 text-foreground">{u.email}</td>
                  <td className="p-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-xs font-medium",
                        u.role === "admin"
                          ? "bg-purple-100 text-purple-800"
                          : u.role === "volunteer"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-pink-100 text-pink-800",
                      )}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-xs font-medium",
                        u.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800",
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
        <EmptyState message="No users found." />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout shell                                                        */
/* ------------------------------------------------------------------ */

function DashboardPage({
  user,
  data,
  onSignOut,
}: {
  user: DashboardUser;
  data: DashboardData;
  onSignOut: () => Promise<void>;
}) {
  const role = user.role;

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar role={role ?? "donor"} />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader
          userName={user.name}
          userRole={role}
          onSignOut={onSignOut}
        />

        {role === "donor" && <DonorDashboard data={data} user={user} />}
        {role === "volunteer" && <VolunteerDashboard data={data} user={user} />}
        {role === "admin" && <AdminDashboard data={data} user={user} />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page entry                                                          */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  // better-auth's default session type has no `role`; cast to our shape
  const user = session?.user as SessionUser | undefined;
  const userRole = user?.role;

  const [dashboardData, setDashboardData] = useState<DashboardData>({});

  useEffect(() => {
    if (!userRole) return;

    let cancelled = false;

    async function loadData() {
      try {
        if (userRole === "donor") {
          const res = await dashboard.donorSummary();
          const body = res.data as ApiResponse<DonorSummary>;
          if (!cancelled && body?.success) {
            setDashboardData((prev) => ({ ...prev, donorSummary: body.data }));
          }
          return;
        }

        // volunteer + admin
        const [requestsRes, fundingRes] = await Promise.all([
          dashboard.allRequests(),
          dashboard.fundingStats(),
        ]);

        const requestsBody =
          requestsRes.data as ApiResponse<AllRequestsPayload>;
        const fundingBody = fundingRes.data as ApiResponse<FundingStats>;

        if (cancelled) return;

        setDashboardData((prev) => ({
          ...prev,
          ...(requestsBody?.success && {
            allRequests: requestsBody.data.requests,
            ...(userRole === "admin" && { allUsers: requestsBody.data.users }),
          }),
          ...(fundingBody?.success && { fundingStats: fundingBody.data }),
        }));
      } catch (err: unknown) {
        console.error("Failed to load dashboard data:", err);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [userRole]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
  };

  if (isPending) {
    return <DashboardSkeleton />;
  }

  if (!user) {
    return null;
  }

  return (
    <DashboardPage
      user={{ name: user.name, email: user.email, role: userRole }}
      data={dashboardData}
      onSignOut={handleSignOut}
    />
  );
}
