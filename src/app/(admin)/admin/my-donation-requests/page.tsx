/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { User, Users, Loader2, X, Shield, Calendar, Folder, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { toast } from "sonner";

interface DonationRequestSummary {
  _id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  fullAddress: string;
  contactNumber: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const initialFormValues = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
  fullAddress: "",
  contactNumber: "",
};

const statusStyles: Record<string, string> = {
  pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  inprogress: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  done: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  canceled: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const inputClass =
  "w-full rounded-lg border border-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function AdminMyRequestsPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as any;
  const userId = user?.id;
  const userRole = user?.role;

  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<DonationRequestSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<{
    bloodGroup: string;
    status: string;
    district: string;
  }>({
    bloodGroup: "",
    status: "",
    district: "",
  });
  const [districtInput, setDistrictInput] = useState("");
  const [debouncedDistrict, setDebouncedDistrict] = useState("");

  // Auth + role protection - only admin can access
  useEffect(() => {
    if (userRole !== "admin") {
      toast.error("Access denied: Admin routes only.");
      router.replace("/dashboard");
    }
  }, [userRole, router]);

  // Debounce the district filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDistrict(districtInput.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [districtInput]);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(12),
        skip: String(0),
      });

      if (filters.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
      if (debouncedDistrict) params.set("district", debouncedDistrict);
      if (filters.status) params.set("status", filters.status);

      // Only show requests created by the authenticated admin
      params.set("requesterId", userId);

      const res = await api.get<{ success: boolean; data: any }>(
        `/requests?${params.toString()}`,
      );

      if (res?.data?.success) {
        setRequests(res.data.data?.requests || []);
      }
    } catch (err) {
      setError("Failed to load your donation requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [userId, userRole, JSON.stringify(filters), debouncedDistrict]);

  const handleFilterChange = (name: keyof { bloodGroup: string; status: string }, value: string) => {
    setFilters((previous) => ({ ...previous, [name]: value }));
  };

  const handleSearchChange = (value: string) => {
    // Could add search functionality here
  };

  const STATUS_OPTIONS = [
    { value: "", label: "All Statuses" },
    { value: "pending", label: "Pending" },
    { value: "inprogress", label: "In Progress" },
    { value: "done", label: "Done" },
    { value: "canceled", label: "Cancelled" },
  ];

  const BLOOD_GROUPS_FILTER = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <h2 className="mb-6 text-2xl font-bold text-[#0f0a14] dark:text-white">
        My Donation Requests
      </h2>

      {error && (
        <div className="bg-red-100 text-red-800 rounded-xl p-4 mb-6">
          <p>{error}</p>
        </div>
      )}

      {/* Toolbar with filters */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3 sm:gap-2">
        {/* Blood Group Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.bloodGroup || ""}
            onChange={(e) => handleFilterChange("bloodGroup", e.target.value)}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-[15px] text-[#140a0c] dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500"
            aria-label="Filter by blood group"
          >
            <option value="">All blood groups</option>
            {BLOOD_GROUPS_FILTER.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.status || ""}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-[15px] text-[#140a0c] dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500"
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* District Filter */}
        <div className="flex items-center gap-2">
          <input
            value={filters.district || ""}
            onChange={(e) => setDistrictInput(e.target.value)}
            placeholder="Filter by district"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-[15px] text-[#140a0c] dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500"
            aria-label="Filter by district"
          />
        </div>
      </div>

      {/* Requests table */}
      {loading && (
        <div className="py-12 text-center">
          <Loader2 className="size-6 mx-auto mb-3 animate-spin" />
          <p className="text-muted-foreground/60">Loading your requests...</p>
        </div>
      )}

      {!loading && requests.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-left font-medium text-foreground">Recipient</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Blood Group</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">District</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Status</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Created</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req._id} className="border-b border-border">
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
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        className="rounded-md px-2 py-1 text-xs font-medium text-purple-600 hover:text-purple-800 transition-colors"
                        onClick={() => toast.info("View details")}
                        title="View details"
                      >
                        View
                      </button>
                      <button
                        className="rounded-md px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                        onClick={() => toast.info("Manage request")}
                        title="Manage request"
                      >
                        Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="py-12 text-center">
          <X className="size-6 mx-auto mb-3 text-muted-opacity" />
          <p className="text-muted-foreground/60">
            {requests.length === 0 ? 'No requests found matching your criteria.' : 'Loading...'}
          </p>
        </div>
      )}
    </div>
  );
}