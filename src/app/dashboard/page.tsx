/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useEffect, useState } from "react";
import { User, CheckCircle, Heart, Shield, Users, Calendar, Folder, LogOut, } from "lucide-react";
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
import { dashboard } from "@/lib/api/client";
import axios from "axios";

/**
 * Design System Constants - LifeDrop Dark Theme
 * Matching the BloodLink reference screenshot specifications
 */
const DESIGN = {
  // Color palette
  background: "rgb(9, 14, 25)",
  sidebar: "rgb(14, 22, 38)",
  card: "rgb(21, 26, 41)",
  accent: "red", // Primary accent color
  text: "#FFFFFF",
  muted: "rgba(255, 255, 255, 0.5)",
  border: "rgba(255, 255, 255, 0.1)",

  // Status colors
  status: {
    pending: "bg-pink-100 text-pink-600",
    inprogress: "bg-red-100 text-red-800",
    done: "bg-green-100 text-green-600",
    canceled: "bg-gray-100 text-gray-600",
  },

  // Card styles
  card: "bg-card border border-border rounded-lg p-4 sm:p-6",
  statCard: "bg-card rounded-lg border p-4 sm:p-6 shadow-sm hover:bg-muted/50 dark:hover:bg-white/10 transition-colors duration-200",
};

/**
 * Universal Role-Based Dashboard
 * 
 * After authentication, renders the appropriate dashboard content and navigation
 * based on `user.role` (`donor`, `volunteer`, or `admin`).
 * 
 * Shared layout:
 * - DashboardSidebar (role-based navigation, responsive, fixed user account at bottom)
 * - DashboardHeader (user avatar, profile completion alert, sign out)
 * - Main content area (role-specific dashboard)
 * - Consistent LifeDrop design with BloodLink reference visual language
 */

// ============================================================
// Role-Specific Dashboard Components
// ============================================================

function DonorDashboard({ data, user }: { data: any; user: any }) {
  const { donorSummary } = data || {};
  const recentRequests = donorSummary?.requests?.slice(0, 3) || [];

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome message with Donor badge */}
      {user.name && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg text-white">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground/80">LifeDrop Dashboard</p>
          </div>
        </div>
      )}

      {/* Donor badge */}
      {user.role === 'donor' && (
        <span
          className="inline-flex items-center rounded-full bg-pink-100/30 text-pink-400 text-xs font-medium px-2.5 py-0.5"
        >
          Donor
        </span>
      )}

      {/* Profile completion alert */}
      <ProfileCompletionAlert autoDismiss={false} />

      {/* Create Request Banner */}
      <div className="mt-4 rounded-lg bg-card border border-border p-4 sm:p-6 mb-6">
        <div className="flex items-start gap-3">
          <Heart className="size-5 flex-shrink-0 mt-1 text-white" aria-hidden="true" />
          <div className="flex-1">
            <p className="font-medium text-sm text-white">Create a donation request to save lives</p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">
              Help patients in need by requesting blood donations from qualified donors
            </p>
          </div>
        </div>
      </div>

      {/* Recent Donation Requests section */}
      <RecentDonationRequests limit={3} />

      {/* Donor statistics cards */}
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
            value={recentRequests.length}
            bg="purple"
          />
        </div>
      )}
    </div>
  );
}

function VolunteerDashboard({ data, user }: { data: any; user: any }) {
  const { allRequests, fundingStats } = data || {};

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome message */}
      {user.name && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg text-white">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground/80">LifeDrop Dashboard</p>
          </div>
        </div>
      )}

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
            <h2 className="font-semibold text-xl text-white">All Blood Donation Requests</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {allRequests.map((req, index) => (
              <div
                key={req._id || index}
                className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50 dark:hover:bg-white/10/"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Recipient name and location */}
                  <div>
                    <p className="font-medium text-sm text-white">{req.recipientName}</p>
                    <p className="text-xs text-muted-foreground/60">
                      {req.recipientDistrict} {req.recipientUpazila}
                    </p>
                  </div>

                  {/* Donation date and time */}
                  <div className="text-right sm:text-right">
                    <p className="font-medium text-sm text-white">
                      {new Date(req.donationDate).toLocaleDateString()} {req.donationTime}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      Created: {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Unknown date"}
                    </p>
                  </div>

                  {/* Blood group and status */}
                  <div>
                    <p className="font-medium text-sm text-white">{req.bloodGroup}</p>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        DESIGN.status[req.status as keyof typeof DESIGN.status] || "bg-gray-100 text-gray-600",
                      )}
                    >
                      {req.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-3">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10 text-white"
                        onClick={() => toast.info('View request details')}
                      >
                        View
                      </button>
                      <button
                        className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10 text-white"
                        onClick={() => toast.info('Edit request')}
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
          <CheckCircle className="size-6 mx-auto mb-3 text-primary opacity-50" />
          <p className="text-muted-foreground/60">No donation requests found.</p>
        </div>
      )}
    </div>
  );
}

function AdminDashboard({ data, user }: { data: any; user: any }) {
  const { allUsers, fundingStats } = data || {};

  return (
    <div className="p-4 sm:p-6">
      {/* Welcome message */}
      {user.name && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg text-white">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground/80">LifeDrop Dashboard</p>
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
                <th className="p-3 text-left font-medium text-white">Name</th>
                <th className="p-3 text-left font-medium text-sm text-white">Email</th>
                <th className="p-3 text-left font-medium text-sm text-white">Role</th>
                <th className="p-3 text-left font-medium text-sm text-white">Status</th>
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
                        ? "bg-purple-100 text-purple-800/80"
                        : user.role === "volunteer"
                          ? "bg-blue-100 text-blue-800/80"
                          : "bg-pink-100 text-pink-800/80",
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      user.status === "active" ? "bg-green-100 text-green-800/80" : "bg-red-100 text-red-800/80",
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
          <p className="text-muted-foreground/60">No users found.</p>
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
  data: any;
}

function DashboardPage({ user, data }: DashboardPageProps) {
  const role = user.role;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="flex min-h-screen">
        {/* Sidebar - always rendered for authenticated users */}
        <DashboardSidebar role={role} />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-screen">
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

  const [dashboardData, setDashboardData] = useState<any>({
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
        if (userRole === "donor") {
          const res = await dashboard.donorSummary();
          if (res?.data?.success) {
            setDashboardData(prev => ({
              ...prev,
              donorSummary: res.data.data,
            }));
          }
        }

        // Fetch all requests for volunteer/admin role
        if (userRole === "volunteer" || userRole === "admin") {
          const res = await dashboard.allRequests();
          if (res?.data?.success) {
            if (userRole === "volunteer") {
              setDashboardData(prev => ({
                ...prev,
                allRequests: res.data.data.requests,
              }));
            } else {
              setDashboardData(prev => ({
                ...prev,
                allRequests: res.data.data.requests,
                allUsers: res.data.data.users,
              }));
            }
          }
        }

        // Fetch funding stats for volunteer and admin
        if (userRole === "volunteer" || userRole === "admin") {
          const fundingRes = await dashboard.fundingStats();
          if (fundingRes?.data?.success) {
            setDashboardData(prev => ({
              ...prev,
              fundingStats: fundingRes.data.data,
            }));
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