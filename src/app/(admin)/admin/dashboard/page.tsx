/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useEffect, useState } from "react";
import { User, LayoutDashboard, Users, Shield, Calendar, Folder, Heart, Settings, LogOut, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { StatsCard } from "@/components/layout/DashboardStats";
import { dashboard } from "@/lib/api/client";

interface DashboardPageProps {
  user: {
    name?: string;
    email?: string;
    role: string;
  };
  data: any;
}

/**
 * Admin Dashboard
 * Shows admin-specific statistics and management operations.
 * Fetches real statistics from existing backend APIs.
 */

function AdminDashboard({ data, user }: { data: any; user: any }) {
  const { allUsers, allRequests, fundingStats } = data || {};

  // Calculate statistics
  const totalUsers = allUsers?.length || 0;
  const totalDonors = allUsers?.filter((u: any) => u.role === 'donor').length || 0;
  const totalVolunteers = allUsers?.filter((u: any) => u.role === 'volunteer').length || 0;
  const totalAdmins = allUsers?.filter((u: any) => u.role === 'admin').length || 0;

  // Calculate request status counts
  const requests = allRequests || [];
  const pendingRequests = requests.filter((req: any) => req.status === 'pending').length;
  const inProgressRequests = requests.filter((req: any) => req.status === 'inprogress').length;
  const completedRequests = requests.filter((req: any) => req.status === 'done').length;
  const cancelledRequests = requests.filter((req: any) => req.status === 'canceled').length;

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
            </div>
          </div>
        )}

        {/* Profile completion alert */}
        <div className="mb-4">
          {/* Profile completion check will be added later */}
        </div>

        {/* Overview stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          {/* Total Users card */}
          <StatsCard
            title="Total Users"
            value={totalUsers.toLocaleString()}
            bg="blue"
          />

          {/* Total Donors card */}
          <StatsCard
            title="Total Donors"
            value={totalDonors.toLocaleString()}
            bg="purple"
          />

          {/* Total Volunteers card */}
          <StatsCard
            title="Total Volunteers"
            value={totalVolunteers.toLocaleString()}
            bg="blue"
          />

          {/* Total Admins card */}
          <StatsCard
            title="Total Admins"
            value={totalAdmins.toLocaleString()}
            bg="purple"
          />
        </div>

        {/* Requests status summary */}
        {requests.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <div className="rounded-lg border p-4 sm:p-6 bg-card/50">
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-pink-600">{pendingRequests}</p>
            </div>
            <div className="rounded-lg border p-4 sm:p-6 bg-card/50">
              <p className="text-sm text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-red-600">{inProgressRequests}</p>
            </div>
            <div className="rounded-lg border p-4 sm:p-6 bg-card/50">
              <p className="text-sm text-muted-foreground">Completed</p>
              <p className="text-2xl font-bold text-green-600">{completedRequests}</p>
            </div>
            <div className="rounded-lg border p-4 sm:p-6 bg-card/50">
              <p className="text-sm text-muted-foreground">Cancelled</p>
              <p className="text-2xl font-bold text-gray-600">{cancelledRequests}</p>
            </div>
          </div>
        )}

        {/* Recent Users */}
        {allUsers && allUsers.length > 0 ? (
          <div className="mt-6">
            <h2 className="mb-4 text-xl font-bold text-[#0f0a14] dark:text-white">
              Recent Users
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full rounded-lg border border-border">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-3 text-left font-medium text-foreground">Name</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">Email</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">Role</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allUsers
                    .sort((a: any, b: any) => (b.createdAt || b._id?.toString() || '') - (a.createdAt || a._id?.toString() || ''))
                    .slice(0, 5)
                    .map((usr: any, index: number) => (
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
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-6 p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
            <CheckCircle className="size-6 mx-auto mb-3 text-primary opacity-50" />
            <p className="text-muted-foreground/60">No users found.</p>
          </div>
        )}

        {/* Recent Donation Requests */}
        {allRequests && allRequests.length > 0 ? (
          <div className="mt-6">
            <h2 className="mb-4 text-xl font-bold text-[#0f0a14] dark:text-white">
              Recent Donation Requests
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full rounded-lg border border-border">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-3 text-left font-medium text-foreground">Recipient</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">Blood Group</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">District</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">Status</th>
                    <th className="p-3 text-left font-medium text-sm text-foreground">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {allRequests
                    .sort((a: any, b: any) => (b.createdAt || b._id?.toString() || '') - (a.createdAt || a._id?.toString() || ''))
                    .slice(0, 5)
                    .map((req: any, index: number) => (
                      <tr key={req._id || index} className="border-b border-border">
                        <td className="p-3">
                          <p className="font-medium text-foreground">{req.recipientName}</p>
                          <p className="text-xs text-muted-foreground/60">
                            {req.recipientDistrict}, {req.recipientUpazila}
                          </p>
                        </td>
                        <td className="p-3">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                              "bg-gray-100 text-gray-600",
                            )}>
                            {req.bloodGroup}
                          </span>
                        </td>
                        <td className="p-3">{req.recipientDistrict}</td>
                        <td className="p-3">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-xs font-medium",
                            req.status === "pending" ? "bg-yellow-100 text-yellow-700/80" : req.status === "inprogress" ? "bg-blue-100 text-blue-700/80" : req.status === "done" ? "bg-green-100 text-green-700/80" : "bg-gray-100 text-gray-700/80",
                          )}>
                            {req.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <p className="text-xs text-muted-foreground/60">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="mt-6 p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
            <CheckCircle className="size-6 mx-auto mb-3 text-primary opacity-50" />
            <p className="text-muted-foreground/60">No donation requests found.</p>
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
    <div>
      {role === 'admin' && <AdminDashboard data={data} user={user} />}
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
            setDashboardData((prev: any) => ({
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
              setDashboardData((prev: any) => ({
                ...prev,
                allRequests: res.data.data?.requests,
              }));
            } else {
              setDashboardData((prev: any) => ({
                ...prev,
                allRequests: res.data.data?.requests,
                allUsers: res.data.data?.users,
              }));
            }
          }
        }

        // Fetch funding stats for volunteer and admin
        if (userRole === "volunteer" || userRole === "admin") {
          const fundingRes = await dashboard.fundingStats();
          if (fundingRes?.data?.success) {
            setDashboardData((prev: any) => ({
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