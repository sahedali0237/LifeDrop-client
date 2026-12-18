"use client";

import { useEffect, useState } from "react";
import { User, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StatsCard } from "@/components/layout/DashboardStats";
import { DashboardSkeleton } from "@/components/layout/DashboardSkeleton";
import { RecentDonationRequests } from "@/components/dashboard/RecentDonationRequests";
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert";

interface DonorSummary {
  total: number;
  inprogress: number;
  done: number;
  requests: any[];
}

interface FundingStats {
  total: number;
  totalContributors: number;
  currency: string;
  transactions: number;
}

interface DashboardData {
  donorSummary?: DonorSummary;
  allRequests?: any[];
  allUsers?: any[];
  fundingStats?: FundingStats;
  user?: {
    name?: string;
    email?: string;
    role: string;
  };
}

/**
 * Universal Role-Based Dashboard
 * 
 * After authentication, renders the appropriate dashboard content and navigation
 * based on `user.role` (`donor`, `volunteer`, or `admin`).
 * 
 * Shared layout:
 * - DashboardSidebar (role-based navigation)
 * - DashboardHeader (user avatar, profile completion alert, sign out)
 * - Main content area (role-specific dashboard)
 * - Consistent LifeDrop design (white, red/pink accents, rounded cards, subtle shadows)
 */

// Role-specific dashboard components

function DonorDashboard({ data, user }: { data: DashboardData; user: any }) {
  const { donorSummary } = data || {};
  const recentRequests = donorSummary?.requests?.slice(0, 3) || [];

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome message */}
      {user.name && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground">LifeDrop Dashboard</p>
          </div>
        </div>
      )}

      {/* Profile completion alert */}
      <ProfileCompletionAlert autoDismiss={false} />

      {/* Recent Donation Requests section */}
      <RecentDonationRequests limit={3} />

      {/* Donor stats */}
      {donorSummary && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-6">
          <StatsCard title="Total Requests" value={donorSummary.total} bg="pink" />
          <StatsCard title="In Progress" value={donorSummary.inprogress} bg="purple" />
          <StatsCard title="Completed" value={donorSummary.done} bg="green" />
          <StatsCard title="Latest Requests" value={recentRequests.length} bg="purple" />
        </div>
      )}
    </div>
  );
}

function VolunteerDashboard({ data, user }: { data: DashboardData; user: any }) {
  const { allRequests, fundingStats } = data || {};

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome message */}
      {user.name && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground">LifeDrop Dashboard</p>
          </div>
        </div>
      )}

      {/* Profile completion alert */}
      <ProfileCompletionAlert autoDismiss={false} />

      {/* Funding statistics */}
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
            value={fundingStats.totalContributors.toLocaleString()}
            bg="blue"
          />
          <StatsCard title="Transactions" value={fundingStats.transactions} bg="green" />
        </div>
      )}

      {/* All Donation Requests section */}
      {allRequests && allRequests.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-xl">All Blood Donation Requests</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allRequests.map((req, index) => (
              <div
                key={req._id || index}
                className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50 dark:hover:bg-white/10/"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <p className="font-medium text-sm">{req.recipientName}</p>
                    <p className="text-xs text-muted-foreground">
                      {req.recipientDistrict} {req.recipientUpazila}
                    </p>
                  </div>

                  <div className="text-right sm:text-right">
                    <p className="font-medium text-sm">
                      {new Date(req.donationDate).toLocaleDateString()} {req.donationTime}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Created: {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Unknown date"}
                    </p>
                  </div>

                  <div>
                    <p className="font-medium text-sm">{req.bloodGroup}</p>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        req.status === "pending"
                          ? "bg-pink-100 text-pink-600"
                          : req.status === "inprogress"
                            ? "bg-red-100 text-red-800"
                            : req.status === "done"
                              ? "bg-green-100 text-green-600"
                              : "bg-gray-100 text-gray-600",
                      )}
                    >
                      {req.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
          <CheckCircle className="size-6 mx-auto mb-3 text-primary opacity-50" />
          <p className="text-muted-foreground">No donation requests found.</p>
        </div>
      )}
    </div>
  );
}

function AdminDashboard({ data, user }: { data: DashboardData; user: any }) {
  const { allUsers, fundingStats } = data || {};

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome message */}
      {user.name && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground">LifeDrop Dashboard</p>
          </div>
        </div>
      )}

      {/* Profile completion alert */}
      <ProfileCompletionAlert autoDismiss={false} />

      {/* Overview stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
        {fundingStats && (
          <StatsCard
            title="Total Funding"
            value={fundingStats.total.toLocaleString()}
            subtitle={fundingStats.currency}
            bg="purple"
          />
        )}

        <StatsCard title="Total Users" value={allUsers?.length || 0} bg="blue" />
      </div>

      {/* Users table */}
      {allUsers && allUsers.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-left font-medium text-sm">Name</th>
                <th className="p-3 text-left font-medium text-sm">Email</th>
                <th className="p-3 text-left font-medium text-sm">Role</th>
                <th className="p-3 text-left font-medium text-sm">Status</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map((user, index) => (
                <tr key={user._id || index} className="border-b border-border">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt=""
                          className="size-4 rounded-full object-cover"
                        />
                      ) : (
                        <User className="size-4" />
                      )}
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      user.role === "admin"
                        ? "bg-purple-100 text-purple-800"
                        : user.role === "volunteer"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-pink-100 text-pink-800",
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      user.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800",
                    )}>
                      {user.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
          <CheckCircle className="size-6 mx-auto mb-3 text-primary opacity-50" />
          <p className="text-muted-foreground">No users found.</p>
        </div>
      )}
    </div>
  );
}

/* Main Dashboard page */

interface DashboardPageProps {
  user: {
    name?: string;
    email?: string;
    role: string;
  };
  data: DashboardData;
}

function DashboardPage({ user, data }: DashboardPageProps) {
  const role = user.role;

    return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="flex">
        {/* Sidebar - always rendered for authenticated users */}
        <DashboardSidebar role={role} />

        {/* Main content */}
        <div className="flex-1 flex flex-col">
          <DashboardHeader
            userName={user.name}
            userRole={role}
            onSignOut={() => {
              // Sign out will be handled by the UserMenu
              return Promise.resolve();
            }}
          />

          {/* Dashboard content based on role */}
          {role === 'donor' && <DonorDashboard data={data} user={user} />}
          {role === 'volunteer' && <VolunteerDashboard data={data} user={user} />}
          {role === 'admin' && <AdminDashboard data={data} user={user} />}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: session } = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;
  const userRole = user?.role;

  const [dashboardData, setDashboardData] = useState<DashboardData>({
    user: user
      ? {
          name: user.name,
          email: user.email,
          role: userRole,
        }
      : undefined,
  });

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch data based on role
        let endpoint = "/api/dashboard/donor-summary";

        if (userRole === "volunteer") {
          endpoint = "/api/dashboard/all-requests";
        } else if (userRole === "admin") {
          endpoint = "/api/dashboard/all-requests";
        }

        if (!userRole) {
          return;
        }

        const res = await fetch(endpoint, {
          headers: {},
        });

        if (res.ok) {
          const json = await res.json();

          if (userRole === "donor") {
            if (json?.success) {
              setDashboardData(prev => ({
                ...prev,
                donorSummary: json.data,
              }));
            }
          } else if (userRole === "volunteer") {
            if (json?.success) {
              setDashboardData(prev => ({
                ...prev,
                allRequests: json.data.requests,
              }));
            }
          } else if (userRole === "admin") {
            if (json?.success) {
              setDashboardData(prev => ({
                ...prev,
                allRequests: json.data.requests,
                allUsers: json.data.users,
              }));
            }
          }
        }

        // Fetch funding stats for volunteer and admin
        if (userRole === "volunteer" || userRole === "admin") {
          const fundingRes = await fetch("/api/funding/stats", {
            headers: {},
          });
          if (fundingRes.ok) {
            const json = await fundingRes.json();
            if (json?.success) {
              setDashboardData(prev => ({
                ...prev,
                fundingStats: json.data,
              }));
            }
          }
        }
      } catch (err: unknown) {
        console.error("Failed to load dashboard data:", err);
      }
    }

    loadData();

    return () => {};
  }, [userRole, user]);

  if (!user) {
    return null;
  }

  return <DashboardPage user={{ name: user.name, email: user.email, role: userRole }} data={dashboardData} />;
}