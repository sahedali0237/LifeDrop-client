"use client";

import { cn } from "@/lib/utils";
import { User, Folder, CheckCircle, } from "lucide-react";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";
import { useState, useEffect } from "react";
import Link from "next/link";

/**
 * Design system status colors matching the BloodLink reference
 */
const STATUS_COLORS = {
  pending: { bg: "bg-pink-100/30", fg: "text-pink-400", label: "Pending" },
  inprogress: { bg: "bg-red-100/30", fg: "text-red-400", label: "In Progress" },
  done: { bg: "bg-green-100/30", fg: "text-green-400", label: "Done" },
  canceled: { bg: "bg-gray-100/30", fg: "text-gray-400", label: "Canceled" },
};

/**
 * Donation request interface matching backend schema
 */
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

/**
 * Props for RecentDonationRequests component
 */
interface RecentDonationRequestsProps {
  limit?: number;
}

/**
 * RecentDonationRequests - Shows latest donation requests with role-appropriate actions
 * Fetches data from backend API using centralized API client with JWT auth
 */
export function RecentDonationRequests({ limit = 3 }: RecentDonationRequestsProps) {
  const { data: session } = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;
  const userRole = user?.role ?? 'donor';

  const [requests, setRequests] = useState<DonationRequest[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        // Choose endpoint based on role - backend handles authorization via JWT
        let endpoint: string;

        if (userRole === 'donor') {
          endpoint = "/api/dashboard/donor-summary";
        } else if (userRole === 'volunteer' || userRole === 'admin') {
          endpoint = "/api/dashboard/all-requests";
        } else {
          endpoint = "/api/dashboard/donor-summary";
        }

        const res = await dashboard.donorSummary();

        if (!res?.data?.success || !res.data.requests) {
          setRequests([]);
          return;
        }

        // If this is a donor summary, extract requests; otherwise use all-requests data
        if (userRole === 'donor' && res.data?.data?.requests) {
          setRequests(res.data.data.requests as DonationRequest[]);
        } else if (userRole !== 'donor' && res.data?.data?.requests) {
          setRequests(res.data.data.requests as DonationRequest[]);
        } else if (res.data?.requests) {
          setRequests(res.data.requests as DonationRequest[]);
        } else {
          setRequests([]);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unknown error";
        console.error("Failed to fetch donation requests:", message);
        setRequests([]);
      }
    }

    loadData();

    return () => {};
  }, [userRole]);

  const sortedRequests = requests.sort(
    (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime(),
  );

  const topRequests = sortedRequests.slice(0, limit);

  return (
    <div className="space-y-4">
      {/* Section heading with role-appropriate link */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-xl text-foreground">Recent Donation Requests</h2>
        <div className="flex items-center gap-2 text-sm font-medium">
          {userRole !== 'donor' && (
            <Link
              href="/dashboard/my-donation-requests"
              className={cn(
                "flex items-center gap-3 text-foreground underline underline-offset-2 hover:text-muted-foreground/90",
                "hover:opacity-90",
              )}
            >
              <Folder className="size-4 text-foreground" aria-hidden="true" /> My Requests
            </Link>
          )}
          {userRole === 'donor' && (
            <Link
              href="/dashboard/my-donation-requests"
              className={cn(
                "flex items-center gap-3 text-underline underline-offset-2 hover:text-muted-foreground/90",
                "hover:opacity-90",
              )}
            >
              <Folder className="size-4 text-foreground" aria-hidden="true" /> My Requests
            </Link>
          )}
        </div>
      </div>

      {/* Request rows */}
      {topRequests.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topRequests.map((req, index) => (
            <div
              key={req._id || index}
              className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50 dark:hover:bg-card/10"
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
                      STATUS_COLORS[req.status as keyof typeof STATUS_COLORS]?.bg || "bg-card/20",
                      STATUS_COLORS[req.status as keyof typeof STATUS_COLORS]?.fg || "text-muted-foreground",
                    )}
                  >
                    {STATUS_COLORS[req.status as keyof typeof STATUS_COLORS]?.label || req.status}
                  </span>
                </div>

                {/* Donor name/email only when status is inprogress and user is donor */}
                {req.status === "inprogress" && userRole === 'donor' && (
                  <div className="mt-2 text-xs text-muted-foreground/60">
                    {req.donorName ?? req.donorEmail ?? "Unknown donor"}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-3 flex gap-2">
                  <button
                    className="flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100/30 dark:hover:bg-card/20 text-foreground"
                    onClick={() => alert('View request details')}
                  >
                    View
                  </button>
                  <button
                    className="flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100/30 dark:hover:bg-card/20 text-foreground"
                    onClick={() => alert('Edit request')}
                  >
                    Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
          <CheckCircle
            className="size-6 mx-auto mb-3 text-primary opacity-50"
          />
          <p className="text-muted-foreground/60">No donation requests found.</p>
        </div>
      )}
    </div>
  );
}