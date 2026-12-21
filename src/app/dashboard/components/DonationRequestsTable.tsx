"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
  Inbox,
  Droplet,
  XCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { dashboard } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  RequestStatusDropdown,
  REQUEST_STATUS_STYLES,
  REQUEST_STATUS_OPTIONS,
  formatRequestStatus,
  type RequestStatus,
} from "./RequestStatusDropdown";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export interface ManagedRequest {
  _id: string;
  requesterId?: string;
  requesterName?: string;
  requesterEmail?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress?: string;
  bloodGroup: string;
  donationDate: string | Date;
  donationTime: string;
  requestMessage?: string;
  status: RequestStatus;
  donorId?: string | null;
  donorName?: string;
  donorEmail?: string;
  contactNumber?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

interface EditFormValues {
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
}

interface DonationRequestsTableProps {
  /** Current authenticated role. Controls which actions are rendered. */
  role: "admin" | "volunteer";
}

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20";

function getErrorMessage(err: unknown, fallback: string): string {
  const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
  if (msg) return msg;
  return err instanceof Error && err.message ? err.message : fallback;
}

function formatDate(value: string | Date | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

function TableSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4">
          <div className="h-4 flex-1 rounded bg-muted" />
          <div className="h-4 w-28 rounded bg-muted" />
          <div className="h-4 w-24 rounded bg-muted" />
          <div className="h-6 w-24 rounded-full bg-muted" />
          <div className="h-6 w-20 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 break-words text-sm font-medium text-foreground">
        {value && value.trim() ? value : "Not specified"}
      </p>
    </div>
  );
}

export function DonationRequestsTable({ role }: DonationRequestsTableProps) {
  const isAdmin = role === "admin";

  const [requests, setRequests] = useState<ManagedRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [debouncedDistrict, setDebouncedDistrict] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});

  const [statusBusyId, setStatusBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedRequest | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewTarget, setViewTarget] = useState<ManagedRequest | null>(null);
  const [editTarget, setEditTarget] = useState<ManagedRequest | null>(null);
  const [editValues, setEditValues] = useState<EditFormValues | null>(null);
  const [editSaving, setEditSaving] = useState(false);

  // Debounce search + district inputs
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDistrict(districtFilter.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [districtFilter]);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await dashboard.allBloodDonationRequests({
        page,
        limit,
        search: search || undefined,
        status: statusFilter || undefined,
        bloodGroup: bloodGroupFilter || undefined,
        district: debouncedDistrict || undefined,
      });
      const body = res.data as {
        success?: boolean;
        message?: string;
        data?: {
          requests?: ManagedRequest[];
          total?: number;
          totalPages?: number;
          statusCounts?: Record<string, number>;
        };
      };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to load donation requests");
      }
      setRequests(body.data?.requests ?? []);
      setTotal(body.data?.total ?? 0);
      setTotalPages(body.data?.totalPages ?? 1);
      setStatusCounts(body.data?.statusCounts ?? {});
    } catch (err: unknown) {
      const message = getErrorMessage(err, "Failed to load donation requests");
      setError(message);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, bloodGroupFilter, debouncedDistrict, reloadKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  const handleStatusChange = async (request: ManagedRequest, status: RequestStatus) => {
    if (status === request.status) return;
    setStatusBusyId(request._id);
    try {
      const res = await dashboard.updateDonationRequestStatus(request._id, status);
      const body = res.data as { success?: boolean; message?: string };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to update status");
      }
      toast.success(`Request status updated to ${formatRequestStatus(status)}`);
      setRequests((prev) =>
        prev.map((r) => (r._id === request._id ? { ...r, status } : r)),
      );
      setViewTarget((prev) => (prev?._id === request._id ? { ...prev, status } : prev));
      setStatusCounts((prev) => ({ ...prev, [request.status]: Math.max(0, (prev[request.status] ?? 1) - 1), [status]: (prev[status] ?? 0) + 1 }));
      // If filtered by status, refetch to keep the list accurate
      if (statusFilter) setReloadKey((k) => k + 1);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to update status"));
    } finally {
      setStatusBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await dashboard.deleteDonationRequest(deleteTarget._id);
      const body = res.data as { success?: boolean; message?: string };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to delete request");
      }
      toast.success("Donation request deleted successfully");
      setDeleteTarget(null);
      setReloadKey((k) => k + 1);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to delete request"));
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (request: ManagedRequest) => {
    setEditTarget(request);
    setEditValues({
      recipientName: request.recipientName ?? "",
      recipientDistrict: request.recipientDistrict ?? "",
      recipientUpazila: request.recipientUpazila ?? "",
      hospitalName: request.hospitalName ?? "",
      bloodGroup: request.bloodGroup ?? "",
      donationDate: request.donationDate
        ? new Date(request.donationDate).toISOString().slice(0, 10)
        : "",
      donationTime: request.donationTime ?? "",
      requestMessage: request.requestMessage ?? "",
      fullAddress: request.fullAddress ?? "",
      contactNumber: request.contactNumber ?? "",
    });
  };

  const handleEditSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editTarget || !editValues || editSaving) return;

    if (
      !editValues.recipientName.trim() ||
      !editValues.recipientDistrict.trim() ||
      !editValues.recipientUpazila.trim() ||
      !editValues.hospitalName.trim() ||
      !editValues.bloodGroup ||
      !editValues.donationDate ||
      !editValues.donationTime ||
      !editValues.contactNumber.trim()
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    const contactNumber = editValues.contactNumber.trim();
    const contactNumberRegex = /^(?:\+88)?01[3-9][0-9]{8}$/;
    if (!contactNumberRegex.test(contactNumber)) {
      toast.error("Please enter a valid phone number. Format: 01XXXXXXXXX or +8801XXXXXXXXX");
      return;
    }

    setEditSaving(true);
    try {
      const payload: Record<string, unknown> = {
        recipientName: editValues.recipientName.trim(),
        recipientDistrict: editValues.recipientDistrict.trim(),
        recipientUpazila: editValues.recipientUpazila.trim(),
        hospitalName: editValues.hospitalName.trim(),
        bloodGroup: editValues.bloodGroup,
        donationDate: editValues.donationDate,
        donationTime: editValues.donationTime,
        requestMessage: editValues.requestMessage.trim(),
        fullAddress: editValues.fullAddress.trim(),
        contactNumber: editValues.contactNumber.trim(),
      };

      const res = await dashboard.updateDonationRequest(editTarget._id, payload);
      const body = res.data as { success?: boolean; message?: string; data?: ManagedRequest };
      if (!body?.success) {
        throw new Error(body?.message || "Failed to update request");
      }
      toast.success("Donation request updated successfully");
      if (body.data) {
        setRequests((prev) =>
          prev.map((r) => (r._id === editTarget._id ? { ...r, ...body.data } : r)),
        );
      } else {
        setReloadKey((k) => k + 1);
      }
      setEditTarget(null);
      setEditValues(null);
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to update request"));
    } finally {
      setEditSaving(false);
    }
  };

  const setEditField = (name: keyof EditFormValues, value: string) => {
    setEditValues((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const hasFilters = !!(search || statusFilter || bloodGroupFilter || debouncedDistrict);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-foreground">
            <Droplet className="size-6 text-pink-600" aria-hidden="true" />
            All Blood Donation Requests
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAdmin
              ? "View, edit, delete and update the status of all donation requests."
              : "View all donation requests and update their donation status."}
          </p>
        </div>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-2">
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
          Total: {Object.values(statusCounts).reduce((a, b) => a + b, 0)}
        </span>
        {REQUEST_STATUS_OPTIONS.map((option) => (
          <span
            key={option.value}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-medium",
              REQUEST_STATUS_STYLES[option.value],
            )}
          >
            {option.label}: {statusCounts[option.value] ?? 0}
          </span>
        ))}
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search recipient, hospital, requester, district..."
            aria-label="Search donation requests"
            className={cn(inputClass, "pl-9")}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by status"
          className={inputClass}
        >
          <option value="">All statuses</option>
          {REQUEST_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <select
          value={bloodGroupFilter}
          onChange={(e) => {
            setBloodGroupFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by blood group"
          className={inputClass}
        >
          <option value="">All blood groups</option>
          {BLOOD_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          placeholder="Filter by district"
          aria-label="Filter by district"
          className={cn(inputClass, "lg:col-span-1")}
        />

        {hasFilters && (
          <div className="flex items-center lg:col-span-3 lg:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchInput("");
                setStatusFilter("");
                setBloodGroupFilter("");
                setDistrictFilter("");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <span className="flex items-center gap-2">
            <XCircle className="size-4" />
            {error}
          </span>
          <Button variant="outline" size="sm" onClick={() => setReloadKey((k) => k + 1)}>
            <RefreshCw className="mr-1 size-3.5" />
            Retry
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <TableSkeleton />
        ) : requests.length === 0 ? (
          <div className="p-10 text-center">
            <Inbox className="mx-auto mb-3 size-8 text-primary opacity-40" />
            <p className="font-medium text-foreground">No donation requests found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasFilters
                ? "Try adjusting your search or filters."
                : "There are no donation requests yet."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead>
                <tr className="border-b border-border bg-muted/40">
                  {[
                    "Recipient",
                    "Requester",
                    "Blood Group",
                    "District",
                    "Donation Date",
                    "Status",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={cn(
                        "p-3 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground",
                        heading === "Actions" && "text-right",
                      )}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr
                    key={request._id}
                    className="border-b border-border last:border-0 hover:bg-muted/30"
                  >
                    <td className="p-3">
                      <p className="font-medium text-foreground">
                        {request.recipientName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.hospitalName}
                      </p>
                    </td>
                    <td className="p-3">
                      <p className="text-sm text-foreground">
                        {request.requesterName || "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.requesterEmail || ""}
                      </p>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800 dark:bg-red-950 dark:text-red-300">
                        {request.bloodGroup}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-muted-foreground">
                      {request.recipientDistrict}
                      {request.recipientUpazila ? `, ${request.recipientUpazila}` : ""}
                    </td>
                    <td className="p-3">
                      <p className="text-sm text-foreground">
                        {formatDate(request.donationDate)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {request.donationTime}
                      </p>
                    </td>
                    <td className="p-3">
                      <RequestStatusDropdown
                        value={request.status}
                        busy={statusBusyId === request._id}
                        onChange={(status) => handleStatusChange(request, status)}
                      />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setViewTarget(request)}
                        >
                          <Eye className="size-3.5" />
                          <span className="sr-only sm:not-sr-only">View</span>
                        </Button>
                        {isAdmin && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEdit(request)}
                            >
                              <Pencil className="size-3.5" />
                              <span className="sr-only sm:not-sr-only">Edit</span>
                            </Button>
                            {(request.status === "pending" ||
                              request.status === "inprogress") && (
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={() => setDeleteTarget(request)}
                              >
                                <Trash2 className="size-3.5" />
                                <span className="sr-only sm:not-sr-only">Delete</span>
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && requests.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p className="text-xs text-muted-foreground">
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} requests
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-3.5" />
              Previous
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* View details dialog */}
      <Dialog
        open={!!viewTarget}
        onOpenChange={(next: boolean) => {
          if (!next) setViewTarget(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto p-6 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Donation Request Details</DialogTitle>
            <DialogDescription>
              Request ID: {viewTarget?._id}
            </DialogDescription>
          </DialogHeader>

          {viewTarget && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <DetailRow label="Recipient Name" value={viewTarget.recipientName} />
              <DetailRow label="Blood Group" value={viewTarget.bloodGroup} />
              <DetailRow label="District" value={viewTarget.recipientDistrict} />
              <DetailRow label="Upazila" value={viewTarget.recipientUpazila} />
              <DetailRow label="Hospital" value={viewTarget.hospitalName} />
              <DetailRow label="Full Address" value={viewTarget.fullAddress} />
              <DetailRow label="Donation Date" value={formatDate(viewTarget.donationDate)} />
              <DetailRow label="Donation Time" value={viewTarget.donationTime} />
              <DetailRow label="Requester Name" value={viewTarget.requesterName} />
              <DetailRow label="Requester Email" value={viewTarget.requesterEmail} />
              <DetailRow label="Contact Number" value={viewTarget.contactNumber} />
              <DetailRow label="Booked By" value={viewTarget.donorName} />
              <DetailRow
                label="Status"
                value={formatRequestStatus(viewTarget.status)}
              />
              <DetailRow label="Created" value={formatDate(viewTarget.createdAt)} />
              <div className="sm:col-span-2">
                <DetailRow label="Request Message" value={viewTarget.requestMessage} />
              </div>
            </div>
          )}

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewTarget(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit dialog (admin only) */}
      {isAdmin && (
        <Dialog
          open={!!editTarget}
          onOpenChange={(next: boolean) => {
            if (!next && !editSaving) {
              setEditTarget(null);
              setEditValues(null);
            }
          }}
        >
          <DialogContent className="max-h-[88vh] overflow-y-auto p-6 sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Donation Request</DialogTitle>
              <DialogDescription>
                Update the request information. Status is managed separately.
              </DialogDescription>
            </DialogHeader>

            {editValues && (
              <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Recipient Name *
                    </span>
                    <input
                      required
                      value={editValues.recipientName}
                      onChange={(e) => setEditField("recipientName", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Blood Group *
                    </span>
                    <select
                      required
                      value={editValues.bloodGroup}
                      onChange={(e) => setEditField("bloodGroup", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select blood group</option>
                      {BLOOD_GROUPS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      District *
                    </span>
                    <input
                      required
                      value={editValues.recipientDistrict}
                      onChange={(e) => setEditField("recipientDistrict", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Upazila *
                    </span>
                    <input
                      required
                      value={editValues.recipientUpazila}
                      onChange={(e) => setEditField("recipientUpazila", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Hospital Name *
                    </span>
                    <input
                      required
                      value={editValues.hospitalName}
                      onChange={(e) => setEditField("hospitalName", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Full Address
                    </span>
                    <input
                      value={editValues.fullAddress}
                      onChange={(e) => setEditField("fullAddress", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Donation Date *
                    </span>
                    <input
                      required
                      type="date"
                      value={editValues.donationDate}
                      onChange={(e) => setEditField("donationDate", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Donation Time *
                    </span>
                    <input
                      required
                      type="time"
                      value={editValues.donationTime}
                      onChange={(e) => setEditField("donationTime", e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Contact Number *
                    </span>
                    <input
                      type="tel"
                      required
                      value={editValues.contactNumber}
                      onChange={(e) => setEditField("contactNumber", e.target.value)}
                      placeholder="01XXXXXXXXX"
                      pattern="(\+88)?01[3-9][0-9]{8}"
                      inputMode="tel"
                      className={inputClass}
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1 block text-xs font-medium text-muted-foreground">
                      Request Message
                    </span>
                    <textarea
                      rows={3}
                      value={editValues.requestMessage}
                      onChange={(e) => setEditField("requestMessage", e.target.value)}
                      className={cn(inputClass, "resize-none")}
                    />
                  </label>
                </div>

                <DialogFooter className="mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={editSaving}
                    onClick={() => {
                      setEditTarget(null);
                      setEditValues(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={editSaving}
                    className="bg-pink-600 text-white hover:bg-pink-700"
                  >
                    {editSaving && <Loader2 className="mr-1 size-3.5 animate-spin" />}
                    {editSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Delete confirmation dialog (admin only) */}
      {isAdmin && (
        <ConfirmDialog
          open={!!deleteTarget}
          onOpenChange={(next) => {
            if (!next && !deleteLoading) setDeleteTarget(null);
          }}
          title="Delete donation request"
          description={`Delete the donation request for "${deleteTarget?.recipientName ?? ""}"? It will be marked as canceled.`}
          confirmLabel="Delete request"
          destructive
          isLoading={deleteLoading}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
