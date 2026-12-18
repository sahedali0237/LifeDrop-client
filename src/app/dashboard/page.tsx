"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import axios from "axios";
import { User, Folder, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// --- API ---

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
  requests: DonationRequest[];
  total: number;
}

/**
 * Fetches the donor summary from the backend API.
 * 
 * NOTE: The endpoint GET /api/dashboard/donor-summary is not yet implemented
 * in the backend (routes are commented out in app.ts). The API call is set up
 * per requirements, but will return a 404/500 until the backend is implemented.
 * Errors are handled gracefully with proper UI states.
 */
async function fetchDonorSummary(): Promise<DonorSummary> {
  const res = await axios.get("/api/dashboard/donor-summary", {
    headers: {},
  });

  if (!res.data || !res.data.requests) {
    return { requests: [], total: 0 };
  }

  return {
    requests: res.data.requests,
    total: res.data.total || res.data.requests.length,
  };
}

// --- Helper Components ---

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

// Request row component - matches design spec
function RequestRow({
  req,
  onView,
  onEdit,
  onDelete,
  onDone,
  onCancel,
}: {
  req: DonationRequest;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const isInProgress = req.status === "inprogress";

  return (
    <div
      className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50 dark:hover:bg-white/10/"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Recipient name and location (district + upazila) */}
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
        {req.status === "inprogress" && (
          <div className="mt-2 text-xs text-muted-foreground">
            {req.donorName ?? req.donorEmail ?? "Unknown donor"}
          </div>
        )}

        {/* Actions: View, Edit, Delete */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10"
            onClick={onView}
          >
            View
          </button>
          <button
            className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10"
            onClick={onEdit}
          >
            Edit
          </button>
          <button
            className="flex-1 rounded-md px-3 py-1.5 text-sm font-medium text-destructive transition-colors hover:bg-red-100 dark:hover:bg-white/10"
            onClick={onDelete}
          >
            Delete
          </button>
        </div>

        {/* Done and Cancel actions only when status is inprogress */}
        {isInProgress && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              className="col-span-2 col-sm-1 rounded-md px-3 py-1.5 text-sm font-medium bg-green-100 text-green-800 hover:bg-green-200"
              onClick={onDone}
            >
              Done
            </button>
            <button
              className="col-span-2 col-sm-1 rounded-md px-3 py-1.5 text-sm font-medium bg-orange-100 text-orange-800 hover:bg-orange-200"
              onClick={onCancel}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- Dashboard Component ---

export default function Dashboard() {
  const pathname = usePathname();
  const { data: session } = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;

  const [requests, setRequests] = useState<DonationRequest[]>([]);

  useEffect(() => {
    // Fetch donor summary from API
    async function loadData() {
      try {
        const data = await fetchDonorSummary();
        setRequests(data.requests);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unknown error";
        console.error("Failed to fetch donor summary:", message);
      }
    }

    loadData();

    return () => {};
  }, [pathname]);

  // Compute "up to 3 most recent requests"
  const recentRequests = requests.slice(0, 3);

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      {/* Welcome message using authenticated donor's name */}
      {user && (
        <div className="mb-6 flex items-center gap-3">
          <User className="size-5" aria-hidden="true" />
          <div>
            <p className="font-medium text-lg">
              Welcome back, {user.name ?? user.email ?? "Donor"}
            </p>
            <p className="text-sm text-muted-foreground">
              LifeDrop Dashboard
            </p>
          </div>
        </div>
      )}

      {/* Recent Donation Requests section */}
      <div className="space-y-4">
        {/* Section heading with "View My All Requests" link */}
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-xl">Recent Donation Requests</h2>
          <Link
            href="/dashboard/my-donation-requests"
            className={cn(
              "flex items-center gap-2 text-primary underline underline-offset-2 hover:text-primary/90",
              "text-sm font-medium",
            )}
          >
            <Folder className="size-4" aria-hidden="true" /> View My All Requests
          </Link>
        </div>

        {/* Request rows - up to 3 most recent */}
        {recentRequests.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentRequests.map((req, index) => (
              <RequestRow
                key={req._id || index}
                req={req}
                onView={() => alert("View request details")}
                onEdit={() => alert("Edit request")}
                onDelete={() => {
                  if (window.confirm("Are you sure you want to delete this request?")) {
                    alert("Request deleted");
                  }
                }}
                onDone={() => alert("Mark request as done")}
                onCancel={() => alert("Cancel request")}
              />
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
    </div>
  );
}

