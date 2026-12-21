"use client";

import { cn } from "@/lib/utils";
import { Folder, CheckCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";
import { useState, useEffect, useMemo } from "react";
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

type RequestStatus = keyof typeof STATUS_COLORS;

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
  status: RequestStatus;
  donorId?: string | null;
  donorName?: string;
  donorEmail?: string;
  donorPhone?: string;
  contactNumber?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

/**
 * Shape of the dashboard API body. The backend may return the requests
 * either nested under `data` or at the top level, so both are optional.
 */
interface DashboardResponse {
  success: boolean;
  data?: { requests?: DonationRequest[] };
  requests?: DonationRequest[];
}

/**
 * Props for RecentDonationRequests component
 */
interface RecentDonationRequestsProps {
  limit?: number;
}

/**
 * Extracts the response body from an API client result. The client types
 * `data` loosely (as `{}`), so we narrow it here in one place.
 */
function getBody(res: unknown): DashboardResponse | undefined {
  if (typeof res !== "object" || res === null) return undefined;
  return (res as { data?: DashboardResponse }).data;
}

/**
 * RecentDonationRequests - Shows latest donation requests with role-appropriate actions
 * Fetches data from backend API using centralized API client with JWT auth
 */
export function RecentDonationRequests({
  limit = 3,
}: RecentDonationRequestsProps) {
  const { data: session } = authClient.useSession();

  // `role` is an additional field on the user, so narrow it explicitly
  const user = (session?.user ?? null) as { role?: string } | null;
  const userRole = user?.role ?? "donor";

  const [requests, setRequests] = useState<DonationRequest[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        // Volunteers and admins need all requests. If your client does not
        // expose `allRequests` yet, this falls back to the donor summary.
        const client = dashboard as unknown as {
          allRequests?: () => Promise<unknown>;
        };

        const res =
          userRole !== "donor" && client.allRequests
            ? await client.allRequests()
            : await dashboard.donorSummary();

        const body = getBody(res);

        if (!body?.success) {
          if (!cancelled) setRequests([]);
          return;
        }

        if (!cancelled) {
          setRequests(body.data?.requests ?? body.requests ?? []);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("Failed to fetch donation requests:", message);
        if (!cancelled) setRequests([]);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [userRole]);

  // Copy before sorting so state is never mutated
  const topRequests = useMemo(
    () =>
      [...requests]
        .sort(
          (a, b) =>
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime(),
        )
        .slice(0, limit),
    [requests, limit],
  );

  return (
    <div className="space-y-4">
      {/* Section heading with link */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-xl text-foreground">
          Recent Donation Requests
        </h2>
        <div className="flex items-center gap-2 text-sm font-medium">
          <Link
            href="/dashboard/my-donation-requests"
            className="flex items-center gap-3 text-foreground underline underline-offset-2 hover:text-muted-foreground/90 hover:opacity-90"
          >
            <Folder className="size-4 text-foreground" aria-hidden="true" /> My
            Requests
          </Link>
        </div>
      </div>

      {/* Request rows */}
      {topRequests.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topRequests.map((req, index) => {
            const status = STATUS_COLORS[req.status];

            return (
              <div
                key={req._id || index}
                className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50 dark:hover:bg-card/10"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Recipient name and location */}
                  <div>
                    <p className="font-medium text-sm text-foreground">
                      {req.recipientName}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      {req.recipientDistrict} {req.recipientUpazila}
                    </p>
                  </div>

                  {/* Donation date and time */}
                  <div className="text-right">
                    <p className="font-medium text-sm text-foreground">
                      {new Date(req.donationDate).toLocaleDateString()}{" "}
                      {req.donationTime}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      Created:{" "}
                      {req.createdAt
                        ? new Date(req.createdAt).toLocaleDateString()
                        : "Unknown date"}
                    </p>
                  </div>

                  {/* Blood group and status */}
                  <div>
                    <p className="font-medium text-sm text-foreground">
                      {req.bloodGroup}
                    </p>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                        status?.bg || "bg-card/20",
                        status?.fg || "text-muted-foreground",
                      )}
                    >
                      {status?.label || req.status}
                    </span>
                  </div>

                  {/* Donor name/email only when status is inprogress and user is donor */}
                  {req.status === "inprogress" && userRole === "donor" && (
                    <div className="text-xs text-muted-foreground/60 sm:text-right">
                      {req.donorName ?? req.donorEmail ?? "Unknown donor"}
                    </div>
                  )}

                  {/* Contact number - show only to signed-in users */}
                  {userRole !== "donor" && req.contactNumber && (
                    <div className="text-xs text-muted-foreground/60 sm:text-right">
                      {req.contactNumber}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-3 flex gap-2 sm:col-span-2">
                    <button
                      className="flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100/30 dark:hover:bg-card/20 text-foreground"
                      onClick={() => alert("View request details")}
                    >
                      View
                    </button>
                    <button
                      className="flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100/30 dark:hover:bg-card/20 text-foreground"
                      onClick={() => alert("Edit request")}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 sm:p-6 rounded-lg bg-muted/50 text-center">
          <CheckCircle className="size-6 mx-auto mb-3 text-primary opacity-50" />
          <p className="text-muted-foreground/60">
            No donation requests found.
          </p>
        </div>
      )}
    </div>
  );
}
