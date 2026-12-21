"use client";

import Image from "next/image";
import Link from "next/link";
import { User, ArrowRight, Folder, Users } from "lucide-react";
import { DashboardStatsPanel } from "./DashboardStats";

interface StaffDashboardHomeProps {
  user: {
    name?: string;
    role?: "admin" | "volunteer" | "donor";
    avatar?: string;
  };
}

/**
 * Shared dashboard home for Admin and Volunteer roles.
 * Uses the same welcome section as the Donor dashboard and shows
 * real statistics fetched from GET /api/dashboard/stats.
 */
export function StaffDashboardHome({ user }: StaffDashboardHomeProps) {
  const isAdmin = user.role === "admin";

  return (
    <div className="min-w-0 flex-1">
      {/* Same welcome section as the Donor dashboard */}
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
          <p className="text-lg font-medium text-sidebar-foreground">
            Welcome back, {user.name || (isAdmin ? "Admin" : "Volunteer")}
          </p>
          <p className="text-xs capitalize text-muted-foreground">
            {user.role}
          </p>
        </div>
      </div>

      {/* Three dynamic statistics cards */}
      <DashboardStatsPanel />

      {/* Quick links */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/dashboard/all-blood-donation-request"
          className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40 sm:p-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400">
              <Folder className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-medium text-foreground">
                All Blood Donation Requests
              </p>
              <p className="text-xs text-muted-foreground">
                {isAdmin
                  ? "View, edit, delete and update request status"
                  : "View requests and update donation status"}
              </p>
            </div>
          </div>
          <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>

        {isAdmin && (
          <Link
            href="/dashboard/all-users"
            className="group flex items-center justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40 sm:p-5"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-pink-100 text-pink-600 dark:bg-pink-950 dark:text-pink-400">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-medium text-foreground">All Users</p>
                <p className="text-xs text-muted-foreground">
                  Manage roles, block and unblock accounts
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
    </div>
  );
}
