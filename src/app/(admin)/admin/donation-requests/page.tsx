/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Users, Loader2, X, Shield, Calendar, Folder, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { toast } from "sonner";

interface RequestFilter {
  bloodGroup: string;
  status: string;
  district: string;
}

export default function AdminDonationRequestsPage() {
  const router = useRouter();

  const { data: session } = useStore(authClient.$store.atoms.session);
  const user = session?.user ?? null;

  useEffect(() => {
    if (!user) {
      router.push("/sign-in");
      router.refresh();
    }
  }, [user, router]);

  if (!user) return null;

  // Check admin role
  if (user.role !== "admin") {
    toast.error("Access denied: Admin routes only.");
    router.push("/dashboard");
    return null;
  }

  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<RequestFilter>({
    bloodGroup: "",
    status: "",
    district: "",
  });
  const [searchTerm, setSearchTerm] = useState("");

  const loadRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
      if (filters.status) params.set("status", filters.status);
      if (filters.district) params.set("district", filters.district);
      if (searchTerm) params.set("search", searchTerm);

      const res = await api.get(`/dashboard/all-requests?${params.toString()}`);
      if (res?.data?.success) {
        setRequests(res.data.data?.requests || []);
      }
    } catch (err) {
      setError("Failed to load donation requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user?.role, JSON.stringify(filters), searchTerm]);

  // Filter requests
  const filteredRequests = requests.filter((req) => {
    const matchesSearch = !searchTerm ||
      req.recipientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.recipientDistrict.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBloodGroup = !filters.bloodGroup || req.bloodGroup === filters.bloodGroup;
    const matchesStatus = !filters.status || req.status === filters.status;
    const matchesDistrict = !filters.district || req.recipientDistrict === filters.district;
    return matchesSearch && matchesBloodGroup && matchesStatus && matchesDistrict;
  });

  const handleFilterChange = (name: keyof RequestFilter, value: string) => {
    setFilters((previous) => ({ ...previous, [name]: value }));
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
  };

  // Status options for filter
  const STATUS_OPTIONS = [
    { value: "", label: "All Statuses" },
    { value: "pending", label: "Pending" },
    { value: "inprogress", label: "In Progress" },
    { value: "done", label: "Done" },
    { value: "canceled", label: "Cancelled" },
  ];

  // Blood group options for filter
  const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto">
      <h2 className="mb-6 text-2xl font-bold text-[#0f0a14] dark:text-white">
        All Blood Donation Requests
      </h2>

      {error && (
        <div className="bg-red-100 text-red-800 rounded-xl p-4 mb-6">
          <p>{error}</p>
        </div>
      )}

      {/* Toolbar with filters */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3 sm:gap-2">
        {/* Search */}
        <div className="flex-1 sm:flex-auto">
          <div className="relative">
            <X className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by recipient name or district..."
              className="pl-10 w-full h-14 rounded-2xl border border-slate-200 bg-white text-[15px] text-[#140a0c] outline-none transition-all placeholder:text-slate-400 focus:border-[#e4002b] focus:ring-4 focus:ring-[#e4002b]/10 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#ff405e] dark:focus:ring-[#ff405e]/15"
            />
          </div>
        </div>

        {/* Blood Group Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.bloodGroup || ""}
            onChange={(e) => handleFilterChange("bloodGroup", e.target.value)}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-[15px] text-[#140a0c] dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500"
            aria-label="Filter by blood group"
          >
            <option value="">All blood groups</option>
            {BLOOD_GROUPS.map((group) => (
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
            onChange={(e) => handleFilterChange("district", e.target.value)}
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
          <p className="text-muted-foreground/60">Loading donation requests...</p>
        </div>
      )}

      {!loading && filteredRequests.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="p-3 text-left font-medium text-foreground">Recipient</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Blood Group</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">District</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Upazila</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Status</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Requester</th>
                <th className="p-3 text-left font-medium text-sm text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req, index) => (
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
                  <td className="p-3">{req.recipientUpazila}</td>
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
                      {req.requesterName}
                    </p>
                    <p className="text-xs text-muted-foreground/60">
                      {req.requesterEmail}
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
                      {/* Admin can manage all requests */}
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
            {filteredRequests.length === 0 ? 'No requests found matching your criteria.' : 'Loading...'}
          </p>
        </div>
      )}
    </div>
  );
}