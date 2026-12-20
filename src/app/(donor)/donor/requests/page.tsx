"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Eye, Edit, Trash, Info, X, Save } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "better-auth/react";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert";

interface DonationRequestFormValues {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  fullAddress: string;
}

interface DonationRequestSummary extends DonationRequestFormValues {
  _id: string;
  requesterId: string;
  status: string;
  createdAt: string;
}

interface RequestFilters {
  bloodGroup: string;
  district: string;
  status: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data: {
    requests?: DonationRequestSummary[];
    total?: number;
  };
}

const initialFormValues: DonationRequestFormValues = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
  fullAddress: "",
};

const statusStyles: Record<string, string> = {
  pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  inprogress: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  done: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  canceled: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20";

export default function DonorRequestsPage() {
  const router = useRouter();

  const { data: session } = useStore(authClient.$store.atoms.session);

  const { isComplete } = useStore(
    authClient.$store.atoms.profileCompletion,
  ) || {
    isComplete: false,
  };

  const user = session?.user ?? null;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [requests, setRequests] = useState<DonationRequestSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formValues, setFormValues] =
    useState<DonationRequestFormValues>(initialFormValues);

  const [filters, setFilters] = useState<RequestFilters>({
    bloodGroup: "",
    district: "",
    status: "",
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
  });

  // Authentication and role protection
  useEffect(() => {
    if (!session) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    if (user.role !== "donor") {
      toast.error("Access denied: Donor routes only.");
      router.replace("/dashboard");
    }
  }, [session, user, router]);

  // Fetch requests
  const fetchRequests = useCallback(async () => {
    if (!user || user.role !== "donor" || !isComplete) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: String(pagination.limit),
        skip: String((pagination.page - 1) * pagination.limit),
      });

      if (filters.bloodGroup) {
        params.set("bloodGroup", filters.bloodGroup);
      }

      if (filters.district.trim()) {
        params.set("district", filters.district.trim());
      }

      if (filters.status) {
        params.set("status", filters.status);
      }

      const res = await api.get<ApiResponse>(`/requests?${params.toString()}`);

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to fetch requests.");
      }

      setRequests(res.data.data?.requests ?? []);

      setPagination((previous) => ({
        ...previous,
        total: res.data.data?.total ?? 0,
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while loading requests.";

      setError(message);
      setRequests([]);
      setPagination((previous) => ({
        ...previous,
        total: 0,
      }));
    } finally {
      setLoading(false);
    }
  }, [user, isComplete, pagination.page, pagination.limit, filters]);

  useEffect(() => {
    void Promise.resolve().then(fetchRequests);
  }, [fetchRequests]);

  // Update form fields
  const handleFieldChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormValues((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Open create form
  const openCreateForm = () => {
    setEditingId(null);
    setFormValues(initialFormValues);
    setIsFormOpen(true);
  };

  // Open edit form
  const handleEdit = (request: DonationRequestSummary) => {
    setEditingId(request._id);

    setFormValues({
      recipientName: request.recipientName,
      recipientDistrict: request.recipientDistrict,
      recipientUpazila: request.recipientUpazila,
      hospitalName: request.hospitalName,
      bloodGroup: request.bloodGroup,
      donationDate: request.donationDate?.slice(0, 10) ?? "",
      donationTime: request.donationTime,
      requestMessage: request.requestMessage ?? "",
      fullAddress: request.fullAddress ?? "",
    });

    setIsFormOpen(true);
  };

  // Create or update request
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = editingId
        ? await api.patch<ApiResponse>(`/requests/${editingId}`, formValues)
        : await api.post<ApiResponse>("/requests", formValues);

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Request operation failed.");
      }

      toast.success(
        editingId
          ? "Donation request updated successfully."
          : "Donation request created successfully.",
      );

      setIsFormOpen(false);
      setEditingId(null);
      setFormValues(initialFormValues);

      // Refresh the current request list.
      await fetchRequests();
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Request operation failed.";

      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  // Cancel request
  const handleCancel = async (requestId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this donation request?",
    );

    if (!confirmed) return;

    setDeletingId(requestId);

    try {
      const response = await api.delete<ApiResponse>(`/requests/${requestId}`);

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Failed to cancel request.");
      }

      toast.success("Donation request canceled successfully.");

      await fetchRequests();
      router.refresh();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to cancel request.";

      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleFilterChange = (name: keyof RequestFilters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  const totalPages = Math.max(
    1,
    Math.ceil(pagination.total / pagination.limit),
  );

  // Wait for authentication state
  if (!session) {
    return (
      <div className="min-h-screen p-6 text-center text-muted-foreground">
        Loading account...
      </div>
    );
  }

  if (!user || user.role !== "donor") {
    return null;
  }

  if (!isComplete) {
    return (
      <div className="min-h-screen p-4 sm:p-6">
        <ProfileCompletionAlert autoDismiss={false} />

        <div className="mx-auto mt-6 max-w-2xl">
          <h2 className="mb-4 text-2xl font-bold text-foreground">
            My Donation Requests
          </h2>

          <p className="text-sm text-muted-foreground">
            Complete your profile before creating donation requests.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">
        {/* Page header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              My Donation Requests
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your blood donation requests.
            </p>
          </div>

          <Button
            onClick={openCreateForm}
            className="bg-pink-600 text-white hover:bg-pink-700"
          >
            <Plus className="mr-2 size-4" />
            Create Request
          </Button>
        </div>

        {/* Create / Edit form */}
        {isFormOpen && (
          <div className="mb-8 rounded-xl border border-border bg-card p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">
                {editingId
                  ? "Edit Donation Request"
                  : "Create Donation Request"}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingId(null);
                  setFormValues(initialFormValues);
                }}
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                aria-label="Close form"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Recipient Name *
                  </label>
                  <input
                    required
                    name="recipientName"
                    value={formValues.recipientName}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Recipient full name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Blood Group *
                  </label>
                  <select
                    required
                    name="bloodGroup"
                    value={formValues.bloodGroup}
                    onChange={handleFieldChange}
                    className={inputClass}
                  >
                    <option value="">Select blood group</option>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                      (group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    District *
                  </label>
                  <input
                    required
                    name="recipientDistrict"
                    value={formValues.recipientDistrict}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="District"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Upazila *
                  </label>
                  <input
                    required
                    name="recipientUpazila"
                    value={formValues.recipientUpazila}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Upazila"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Hospital Name *
                  </label>
                  <input
                    required
                    name="hospitalName"
                    value={formValues.hospitalName}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Hospital name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Full Address
                  </label>
                  <input
                    name="fullAddress"
                    value={formValues.fullAddress}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Hospital address"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Donation Date *
                  </label>
                  <input
                    required
                    type="date"
                    name="donationDate"
                    value={formValues.donationDate}
                    onChange={handleFieldChange}
                    min={new Date().toISOString().slice(0, 10)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Donation Time *
                  </label>
                  <input
                    required
                    type="time"
                    name="donationTime"
                    value={formValues.donationTime}
                    onChange={handleFieldChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Request Message
                </label>
                <textarea
                  name="requestMessage"
                  value={formValues.requestMessage}
                  onChange={handleFieldChange}
                  rows={4}
                  className={inputClass}
                  placeholder="Provide additional information..."
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-pink-600 text-white hover:bg-pink-700"
                >
                  <Save className="mr-2 size-4" />
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Update Request"
                      : "Create Request"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  disabled={submitting}
                  onClick={() => {
                    setIsFormOpen(false);
                    setEditingId(null);
                    setFormValues(initialFormValues);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center justify-between rounded-lg bg-red-100 p-4 text-sm text-red-800 dark:bg-red-950 dark:text-red-300">
            <p>{error}</p>
            <button onClick={() => setError(null)} aria-label="Dismiss error">
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
          <select
            value={filters.bloodGroup}
            onChange={(event) =>
              handleFilterChange("bloodGroup", event.target.value)
            }
            className={inputClass}
          >
            <option value="">All blood groups</option>
            {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>

          <input
            value={filters.district}
            onChange={(event) =>
              handleFilterChange("district", event.target.value)
            }
            placeholder="Filter by district"
            className={inputClass}
          />

          <select
            value={filters.status}
            onChange={(event) =>
              handleFilterChange("status", event.target.value)
            }
            className={inputClass}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="inprogress">In Progress</option>
            <option value="done">Done</option>
            <option value="canceled">Canceled</option>
          </select>
        </div>

        {/* Request list */}
        {loading ? (
          <div className="py-12 text-center text-muted-foreground">
            <Info className="mx-auto mb-3 size-6 animate-pulse" />
            Loading donation requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-border bg-card py-14 text-center">
            <Info className="mx-auto mb-3 size-8 text-muted-foreground" />

            <h3 className="font-semibold text-foreground">
              No donation requests found
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Create a request or adjust your filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-xl border border-border bg-card p-5 transition-colors hover:bg-muted/40"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {request.recipientName}
                    </h3>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {request.recipientDistrict}, {request.recipientUpazila}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize",
                      statusStyles[request.status] ??
                        "bg-muted text-muted-foreground",
                    )}
                  >
                    {request.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="text-foreground">
                    <span className="text-muted-foreground">Blood group:</span>{" "}
                    <strong>{request.bloodGroup}</strong>
                  </p>

                  <p className="text-foreground">
                    <span className="text-muted-foreground">Hospital:</span>{" "}
                    {request.hospitalName}
                  </p>

                  <p className="text-foreground">
                    <span className="text-muted-foreground">Date:</span>{" "}
                    {request.donationDate
                      ? new Date(request.donationDate).toLocaleDateString()
                      : "Not specified"}
                  </p>

                  <p className="text-foreground">
                    <span className="text-muted-foreground">Time:</span>{" "}
                    {request.donationTime}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      router.push(`/donation-requests/${request._id}`)
                    }
                  >
                    <Eye className="mr-1 size-3.5" />
                    View
                  </Button>

                  {request.requesterId === user.id &&
                    !["done", "canceled"].includes(request.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleEdit(request)}
                      >
                        <Edit className="mr-1 size-3.5" />
                        Edit
                      </Button>
                    )}

                  {request.requesterId === user.id &&
                    !["done", "canceled"].includes(request.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={deletingId === request._id}
                        className="flex-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleCancel(request._id)}
                      >
                        <Trash className="mr-1 size-3.5" />
                        {deletingId === request._id ? "Canceling..." : "Cancel"}
                      </Button>
                    )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.total > pagination.limit && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button
              variant="outline"
              disabled={pagination.page <= 1}
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: previous.page - 1,
                }))
              }
            >
              Previous
            </Button>

            <span className="text-sm text-muted-foreground">
              Page {pagination.page} of {totalPages}
            </span>

            <Button
              variant="outline"
              disabled={pagination.page >= totalPages}
              onClick={() =>
                setPagination((previous) => ({
                  ...previous,
                  page: previous.page + 1,
                }))
              }
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
