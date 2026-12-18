"use client";

import { cn } from "@/lib/utils";
import { User, Folder, CheckCircle, X } from "lucide-react";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import axios from "axios";
import { useState, useEffect } from "react";
import Link from "next/link";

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

interface RecentDonationRequestsProps {
  limit?: number;
}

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
        let endpoint = "/api/dashboard/donor-summary";

        // Choose endpoint based on role
        if (userRole === 'volunteer') {
          endpoint = "/api/dashboard/all-requests";
        } else if (userRole === 'admin') {
          endpoint = "/api/dashboard/all-requests";
        }

        const res = await axios.get(endpoint, {
          headers: {},
        });

        if (!res.data || !res.data.requests) {
          setRequests([]);
          return;
        }

        setRequests(res.data.requests as DonationRequest[]);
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
      {/* Section heading with "View My All Requests" link */}
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-xl">Recent Donation Requests</h2>
        {userRole !== 'donor' && (
          <Link
            href="/dashboard/my-donation-requests"
            className={cn(
              "flex items-center gap-2 text-primary underline underline-offset-2 hover:text-primary/90",
              "text-sm font-medium",
            )}
          >
            <Folder className="size-4" aria-hidden="true" /> View My All Requests
          </Link>
        )}
        {userRole === 'donor' && (
          <Link
            href="/dashboard/my-donation-requests"
            className={cn(
              "flex items-center gap-2 text-primary underline underline-offset-2 hover:text-primary/90",
              "text-sm font-medium",
            )}
          >
            <Folder className="size-4" aria-hidden="true" /> My Requests
          </Link>
        )}
      </div>

      {/* Request rows */}
      {topRequests.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topRequests.map((req, index) => (
            <div
              key={req._id || index}
              className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50 dark:hover:bg-white/10/"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Recipient name and location */}
                <div>
                  <p className="font-medium text-sm">{req.recipientName}</p>
                  <p className="text-xs text-muted-foreground">
                    {req.recipientDistrict} {req.recipientUpazila}
                  </p>
                </div>

                {/* Donation date and time */}
                <div className="text-right sm:text-right">
                  <p className="font-medium text-sm">
                    {new Date(req.donationDate).toLocaleDateString()} {req.donationTime}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Created: {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Unknown date"}
                  </p>
                </div>

                {/* Blood group and status */}
                <div>
                  <p className="font-medium text-sm">{req.bloodGroup}</p>
                  <StatusBadge status={req.status} />
                </div>

                {/* Donor name/email only when status is inprogress */}
                {req.status === "inprogress" && userRole === 'donor' && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    {req.donorName ?? req.donorEmail ?? "Unknown donor"}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10"
                    onClick={() => alert("View request details")}
                  >
                    View
                  </button>
                  <button
                    className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10"
                    onClick={() => alert("Edit request")}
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
          <p className="text-muted-foreground">
            No donation requests found.
          </p>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const statusMap: Record<string, { bg: string; fg: string; label: string }> = {
    pending: { bg: "pink-100", fg: "pink-600", label: "Pending" },
    inprogress: { bg: "red-100", fg: "#e4002b", label: "In Progress" },
    done: { bg: "green-100", fg: "green-600", label: "Done" },
    canceled: { bg: "gray-100", fg: "gray-600", label: "Canceled" },
  };

  const s = statusMap[status] || { bg: "gray-100", fg: "gray-600", label: status };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        `bg-${s.bg} text-${s.fg}`,
      )}
    >
      {s.label}
    </span>
  );
}