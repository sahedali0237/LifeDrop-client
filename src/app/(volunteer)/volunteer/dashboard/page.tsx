/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useEffect, useState } from "react";
import { User, Calendar, Heart, Shield, Users, Folder, LogOut, } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { StatsCard } from "@/components/layout/DashboardStats";
import { DashboardSkeleton } from "@/components/layout/DashboardSkeleton";
import { dashboard } from "@/lib/api/client";
import axios from "axios";

/**
 * Volunteer Dashboard
 * Renders volunteer-specific dashboard content:
 * - Welcome message with Volunteer badge
 * - All donation requests (that volunteers can see)
 * - Tasks section
 * - Funding statistics
 */

interface DashboardPageProps {
  user: {
    name?: string;
    email?: string;
    role: string;
  };
  data: any;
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
            <p className="font-medium text-lg text-foreground">
              Welcome back, {user.name}
            </p>
            <p className="text-sm text-muted-foreground">LifeDrop Dashboard</p>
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
            <h2 className="font-semibold text-xl text-foreground">All Blood Donation Requests</h2>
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
                    <p className="font-medium text-sm text-foreground">{req.recipientName}</p>
                    <p className="text-xs text-muted-foreground/60">
                      {req.recipientDistrict} {req.recipientUpazila}
                    </p>
                  </div>

                  {/* Donation date and time */}
                  <div className="text-right sm:text-right">
                    <p className="font-medium text-sm text-foreground">
                      {new Date(req.donationDate).toLocaleDateString()} {req.donationTime}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      Created: {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Unknown date"}
                    </p>
                  </div>

                  {/* Blood group and status */}
                  <div>
                    <p className="font-medium text-sm text-foreground">{req.bloodGroup}</p>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        "bg-gray-100 text-gray-600",
                      )}
                    >
                      {req.status}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="mt-3">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10 text-foreground"
                        onClick={() => toast.info('View request details')}
                      >
                        View
                      </button>
                      <button
                        className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10 text-foreground"
                        onClick={() => toast.info('Assign request')}
                      >
                        Assign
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

function TasksDashboard({ data, user }: { data: any; user: any }) {
  return (
    <div className="p-4 sm:p-6">
      <h2 className="mb-4 text-2xl font-bold text-[#0f0a14] dark:text-white">
        My Tasks
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Task cards would go here */}
        <div
          className="border rounded-lg p-6 bg-muted/50 text-center"
        >
          <Calendar className="size-6 mx-auto mb-3 text-muted-opacity" />
          <p className="text-muted-foreground/60">No tasks assigned yet.</p>
        </div>
      </div>
    </div>
  );
}

function AssignedRequestsDashboard({ data, user }: { data: any; user: any }) {
  return (
    <div className="p-4 sm:p-6">
      <h2 className="mb-4 text-2xl font-bold text-[#0f0a14] dark:text-white">
        Assigned Requests
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {/* Assigned requests would go here */}
        <div
          className="border rounded-lg p-6 bg-muted/50 text-center"
        >
          <Calendar className="size-6 mx-auto mb-3 text-muted-opacity" />
          <p className="text-muted-foreground/60">No assigned requests.</p>
        </div>
      </div>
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
        {/* Sidebar */}
        <DashboardSidebar role={role} />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-screen">
          <DashboardHeader
            userName={user.name}
            userRole={role}
            onSignOut={() => {
              return Promise.resolve();
            }}
          />

          {/* Dashboard content based on role */}
          {role === 'donor' && <DonorDashboard data={data} user={user} />}
          {role === 'volunteer' && <VolunteerDashboard data={data} user={user} />}
          {role === 'admin' && <AdminDashboard data={data} user={user} />}
          {role === 'volunteer' && <TasksDashboard data={data} user={user} />}
          {role === 'volunteer' && <AssignedRequestsDashboard data={data} user={user} />}
        </div>
      </div>
    </div>
  );
}

export default function Volunteer() {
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