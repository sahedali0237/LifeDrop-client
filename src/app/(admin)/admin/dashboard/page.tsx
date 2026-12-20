/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useEffect, useState } from "react";
import { User, LayoutDashboard, Users, Shield, Calendar, Folder, Heart, Settings, LogOut, } from "lucide-react";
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
 * Admin Dashboard
 * Renders admin-specific dashboard content:
 * - Welcome message with Admin badge
 * - Users management table
 * - Funding statistics
 * - All users list
 */

interface DashboardPageProps {
  user: {
    name?: string;
    email?: string;
    role: string;
  };
  data: any;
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
            <p className="font-medium text-lg text-foreground">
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
                <th className="p-3 text-left font-medium text-foreground">Name</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Email</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Role</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Status</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allUsers.map((usr, index) => (
                <tr key={usr._id || index} className="border-b border-border">
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {usr.avatar ? (
                        <img
                          src={usr.avatar}
                          alt=""
                          className="size-4 rounded-full object-cover"
                        />
                      ) : (
                          <User className="size-4" />
                        )}
                      <span>{usr.name}</span>
                    </div>
                  </td>
                  <td className="p-3">{usr.email}</td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      usr.role === "admin"
                        ? "bg-purple-100 text-purple-800/80"
                        : usr.role === "volunteer"
                          ? "bg-blue-100 text-blue-800/80"
                          : "bg-pink-100 text-pink-800/80",
                    )}>
                      {usr.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      usr.status === "active" ? "bg-green-100 text-green-800/80" : "bg-red-100 text-red-800/80",
                    )}>
                      {usr.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      {usr.role === 'donor' && (
                        <button
                          className="rounded-md px-3 py-1.5 text-xs font-medium text-purple-600 hover:text-purple-800 transition-colors"
                          onClick={() => toast.info('Promote to volunteer')}
                        >
                          Promote
                        </button>
                      )}
                      <button
                        className="rounded-md px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-800 transition-colors"
                        onClick={() => toast.info('View details')}
                        >
                        Details
                      </button>
                    </div>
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
      <div className="flex min-h-span">
        {/* Sidebar */}
        <DashboardSidebar role={role} />

        {/* Main content */}
        <div className="flex-1 flex flex-col min-h-span">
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
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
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