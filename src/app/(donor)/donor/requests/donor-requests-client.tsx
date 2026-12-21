"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Plus, Eye, Edit, Trash, Info, X, Save, HandHeart } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { BookRequestDialog } from "@/components/BookRequestDialog";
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
  contactNumber: string;
}

interface DonationRequestSummary extends DonationRequestFormValues {
  _id: string;
  requesterId: string;
  status: string;
  createdAt: string;
}

interface RequestFilters {
  bloodGroup: string;
  status: string;
}

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: {
    requests?: DonationRequestSummary[];
    total?: number;
  };
}

interface SingleRequestResponse {
  success: boolean;
  message?: string;
  data?: DonationRequestSummary | { request: DonationRequestSummary };
}

interface SessionUser {
  id?: string;
  role?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20";

// TODO: replace with however you really decide a profile is complete.
// (better-auth has no built-in "profileCompletion" function.)
function isProfileComplete(user: SessionUser): boolean {
  return Boolean(user.bloodGroup && user.district && user.upazila);
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null) {
    const serverMessage = (
      error as { response?: { data?: { message?: unknown } } }
    ).response?.data?.message;

    if (typeof serverMessage === "string" && serverMessage) {
      return serverMessage;
    }
  }

  return error instanceof Error && error.message ? error.message : fallback;
}

function todayLocal(): string {
  return new Date().toLocaleDateString("en-CA");
}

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

export default function DonorRequestsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const editId = searchParams.get("editId");

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;
  const userId = user?.id;
  const userRole = user?.role;
  const isDonor = userRole === "donor";
  const isComplete = user ? isProfileComplete(user) : false;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [action, setAction] = useState<{
    id: string;
    type: "book" | "cancel";
  } | null>(null);

  const [statusPendingId, setStatusPendingId] = useState<string | null>(null);

  const [requests, setRequests] = useState<DonationRequestSummary[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] =
    useState<DonationRequestFormValues>(initialFormValues);

  const [filters, setFilters] = useState<RequestFilters>({
    bloodGroup: "",
    status: "",
  });
  const [districtInput, setDistrictInput] = useState("");
  const [debouncedDistrict, setDebouncedDistrict] = useState("");

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
  });

  const handledEditId = useRef<string | null>(null);

  // Auth + role protection
  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    if (userRole !== "donor") {
      toast.error("Access denied: Donor routes only.");
      router.replace("/dashboard");
    }
  }, [isPending, userId, userRole, router]);

  // Debounce the district filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDistrict(districtInput.trim());
      setPagination((previous) => ({ ...previous, page: 1 }));
    }, 400);

    return () => clearTimeout(timer);
  }, [districtInput]);

  const fetchRequests = useCallback(async () => {
    if (!isDonor || !isComplete) return;

    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        limit: String(pagination.limit),
        skip: String((pagination.page - 1) * pagination.limit),
      });

      if (filters.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
      if (debouncedDistrict) params.set("district", debouncedDistrict);
      if (filters.status) params.set("status", filters.status);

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
      setError(
        getErrorMessage(err, "Something went wrong while loading requests."),
      );
      setRequests([]);
      setPagination((previous) => ({ ...previous, total: 0 }));
    } finally {
      setLoading(false);
    }
  }, [
    isDonor,
    isComplete,
    pagination.page,
    pagination.limit,
    filters.bloodGroup,
    filters.status,
    debouncedDistrict,
  ]);

  useEffect(() => {
    // The fetch callback synchronously updates loading/error state before the request.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchRequests();
  }, [fetchRequests]);

  const openEditForm = useCallback((request: DonationRequestSummary) => {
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
      contactNumber: request.contactNumber ?? "",
    });
    setIsFormOpen(true);
  }, []);

  // Open the edit form when arriving with ?editId=...
  useEffect(() => {
    if (
      !editId ||
      !userId ||
      !isDonor ||
      !isComplete ||
      loading ||
      handledEditId.current === editId
    ) {
      return;
    }

    handledEditId.current = editId;

    const startEdit = (request: DonationRequestSummary) => {
      if (request.requesterId !== userId) {
        toast.error("You can only edit your own requests.");
        return;
      }
      openEditForm(request);
    };

    const existing = requests.find((r) => r._id === editId);
    if (existing) {
      startEdit(existing);
      return;
    }

    // Not on the current page/filter, so fetch it directly
    api
      .get<SingleRequestResponse>(`/requests/${editId}`)
      .then((res) => {
        const payload = res.data?.data;
        const request =
          payload && "request" in payload ? payload.request : payload;

        if (!res.data?.success || !request) {
          throw new Error(res.data?.message || "Request not found.");
        }
        startEdit(request);
      })
      .catch((err: unknown) =>
        toast.error(getErrorMessage(err, "Could not load that request.")),
      );
  }, [editId, userId, isDonor, isComplete, loading, requests, openEditForm]);

  const handleFieldChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;
    setFormValues((previous) => ({ ...previous, [name]: value }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFormValues(initialFormValues);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormValues(initialFormValues);

    // Drop ?editId from the URL so a refresh doesn't reopen the form
    if (editId) router.replace(pathname);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const payload: DonationRequestFormValues = {
      recipientName: formValues.recipientName.trim(),
      recipientDistrict: formValues.recipientDistrict.trim(),
      recipientUpazila: formValues.recipientUpazila.trim(),
      hospitalName: formValues.hospitalName.trim(),
      bloodGroup: formValues.bloodGroup,
      donationDate: formValues.donationDate,
      donationTime: formValues.donationTime,
      requestMessage: formValues.requestMessage.trim(),
      fullAddress: formValues.fullAddress.trim(),
      contactNumber: formValues.contactNumber.trim(),
    };

    if (
      !payload.recipientName ||
      !payload.recipientDistrict ||
      !payload.recipientUpazila ||
      !payload.hospitalName ||
      !payload.bloodGroup ||
      !payload.donationDate ||
      !payload.donationTime ||
      !payload.contactNumber
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = editingId
        ? await api.patch<ApiResponse>(`/requests/${editingId}`, payload)
        : await api.post<ApiResponse>("/requests", payload);

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Request operation failed.");
      }

      toast.success(
        editingId
          ? "Donation request updated successfully."
          : "Donation request created successfully.",
      );

      closeForm();
      await fetchRequests();
    } catch (err: unknown) {
      const message = getErrorMessage(err, "Request operation failed.");
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (requestId: string) => {
    if (
      !window.confirm("Are you sure you want to cancel this donation request?")
    ) {
      return;
    }

    setAction({ id: requestId, type: "cancel" });

    try {
      const response = await api.delete<ApiResponse>(`/requests/${requestId}`);

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Failed to cancel request.");
      }

      toast.success("Donation request canceled successfully.");
      await fetchRequests();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to cancel request."));
    } finally {
      setAction(null);
    }
  };

  const handleStatusChange = async (requestId: string, nextStatus: string) => {
    if (statusPendingId === requestId) return;

    const req = requests.find((r) => r._id === requestId);
    if (!req) return;

    const allowed =
      req.status === "pending" ? ["inprogress", "canceled"] : req.status === "inprogress" ? ["done", "canceled"] : [];

    if (!allowed.includes(nextStatus)) {
      toast.error(`Cannot move ${req.status} → ${nextStatus}.`);
      return;
    }

    const confirmMessage =
      nextStatus === "canceled"
        ? "Are you sure you want to cancel this donation request?"
        : nextStatus === "done"
          ? "Are you sure you want to mark this request as done?"
          : "Are you sure you want to confirm this request?";

    if (!window.confirm(confirmMessage)) return;

    setStatusPendingId(requestId);
    try {
      const response = await api.patch<ApiResponse>(`/requests/${requestId}`, {
        status: nextStatus,
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || `Failed to update status to ${nextStatus}.`);
      }

      const label =
        nextStatus === "inprogress" ? "In Progress" : nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1);
      toast.success(`Request status updated to ${label}.`);
      await fetchRequests();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : `Failed to update status to ${nextStatus}.`;
      toast.error(message);
    } finally {
      setStatusPendingId(null);
    }
  };

  const bookRequest = async (requestId: string) => {
    // Prompt for phone number removed - using shared BookRequestDialog instead
    // The dialog will be rendered inline with the request list entries
    setAction({ id: requestId, type: "book" });

    try {
      const response = await api.patch<ApiResponse>(
        `/requests/${requestId}/book`,
        {},
      );

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Failed to book request.");
      }

      toast.success(
        "Request booked successfully! Status changed to in progress.",
      );
      await fetchRequests();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to book request."));
    } finally {
      setAction(null);
    }
  };

  const handleFilterChange = (name: keyof RequestFilters, value: string) => {
    setFilters((previous) => ({ ...previous, [name]: value }));
    setPagination((previous) => ({ ...previous, page: 1 }));
  };

  const totalPages = Math.max(
    1,
    Math.ceil(pagination.total / pagination.limit),
  );

  if (isPending) {
    return (
      <div className="min-h-screen p-6 text-center text-muted-foreground">
        Loading account...
      </div>
    );
  }

  if (!userId || !isDonor) {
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
                onClick={closeForm}
                className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                aria-label="Close form"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Recipient Name *" htmlFor="recipientName">
                  <input
                    id="recipientName"
                    required
                    name="recipientName"
                    value={formValues.recipientName}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Recipient full name"
                  />
                </Field>

                <Field label="Blood Group *" htmlFor="bloodGroup">
                  <select
                    id="bloodGroup"
                    required
                    name="bloodGroup"
                    value={formValues.bloodGroup}
                    onChange={handleFieldChange}
                    className={inputClass}
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((group: string) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="District *" htmlFor="recipientDistrict">
                  <input
                    id="recipientDistrict"
                    required
                    name="recipientDistrict"
                    value={formValues.recipientDistrict}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="District"
                  />
                </Field>

                <Field label="Upazila *" htmlFor="recipientUpazila">
                  <input
                    id="recipientUpazila"
                    required
                    name="recipientUpazila"
                    value={formValues.recipientUpazila}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Upazila"
                  />
                </Field>

                <Field label="Hospital Name *" htmlFor="hospitalName">
                  <input
                    id="hospitalName"
                    required
                    name="hospitalName"
                    value={formValues.hospitalName}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Hospital name"
                  />
                </Field>

                <Field label="Full Address" htmlFor="fullAddress">
                  <input
                    id="fullAddress"
                    name="fullAddress"
                    value={formValues.fullAddress}
                    onChange={handleFieldChange}
                    className={inputClass}
                    placeholder="Hospital address"
                  />
                </Field>

                <Field label="Donation Date *" htmlFor="donationDate">
                  <input
                    id="donationDate"
                    required
                    type="date"
                    name="donationDate"
                    value={formValues.donationDate}
                    onChange={handleFieldChange}
                    min={editingId ? undefined : todayLocal()}
                    className={inputClass}
                  />
                </Field>

                <Field label="Donation Time *" htmlFor="donationTime">
                  <input
                    id="donationTime"
                    required
                    type="time"
                    name="donationTime"
                    value={formValues.donationTime}
                    onChange={handleFieldChange}
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Request Message" htmlFor="requestMessage">
                <textarea
                  id="requestMessage"
                  name="requestMessage"
                  value={formValues.requestMessage}
                  onChange={handleFieldChange}
                  rows={4}
                  className={inputClass}
                  placeholder="Provide additional information..."
                />
              </Field>

              <Field label="Contact Number *" htmlFor="contactNumber">
                <input
                  id="contactNumber"
                  type="tel"
                  name="contactNumber"
                  required
                  value={formValues.contactNumber}
                  onChange={handleFieldChange}
                  className={inputClass}
                  placeholder="01XXXXXXXXX"
                  pattern="(\+88)?01[3-9][0-9]{8}"
                  inputMode="tel"
                />
              </Field>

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
                  onClick={closeForm}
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
            <button
              type="button"
              onClick={() => setError(null)}
              aria-label="Dismiss error"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="mb-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
          <select
            value={filters.bloodGroup}
            onChange={(e) => handleFilterChange("bloodGroup", e.target.value)}
            className={inputClass}
            aria-label="Filter by blood group"
          >
            <option value="">All blood groups</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>

          <input
            value={districtInput}
            onChange={(e) => setDistrictInput(e.target.value)}
            placeholder="Filter by district"
            className={inputClass}
            aria-label="Filter by district"
          />

          <select
            value={filters.status}
            onChange={(e) => handleFilterChange("status", e.target.value)}
            className={inputClass}
            aria-label="Filter by status"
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
            {requests.map((request) => {
              const isOwner = request.requesterId === userId;
              const isOpen = !["done", "canceled"].includes(request.status);
              const isActing = action?.id === request._id;

              return (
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
                        statusStyles[request.status] ?? "bg-muted text-muted-foreground",
                      )}
                    >
                      {request.status === "inprogress"
                        ? "In Progress"
                        : request.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <p className="text-foreground">
                      <span className="text-muted-foreground">
                        Blood group:
                      </span>{" "}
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
                      onClick={() => router.push(`/donation-requests/${request._id}`)}
                    >
                      <Eye className="mr-1 size-3.5" />
                      View
                    </Button>

                    {isOwner && isOpen && (
                      <>
                        {isOwner && request.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            disabled={isActing || statusPendingId === request._id}
                            onClick={() => openEditForm(request)}
                          >
                            <Edit className="mr-1 size-3.5" />
                            Edit
                          </Button>
                        )}

                        {isOwner && request.status === "inprogress" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="flex-1"
                            disabled={isActing || statusPendingId === request._id}
                            onClick={() =>
                              handleStatusChange(request._id, "done")
                            }
                          >
                            {statusPendingId === request._id
                              ? "Updating..."
                              : "Mark as Completed"}
                          </Button>
                        )}

                        {isOwner &&
                          request.status !== "inprogress" &&
                          request.status !== "done" &&
                          request.status !== "canceled" && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={
                                isActing || statusPendingId === request._id
                              }
                              className="flex-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                              onClick={() => handleCancel(request._id)}
                            >
                              <Trash className="mr-1 size-3.5" />
                              {isActing && action?.type === "cancel"
                                ? "Canceling..."
                                : statusPendingId === request._id
                                  ? "Canceling..."
                                  : "Cancel"}
                            </Button>
                          )}
                      </>
                    )}

                    {!isOwner && request.status === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isActing}
                        className="flex-1 bg-pink-500 text-white hover:bg-pink-600"
                        onClick={() => {
                          // Open the shared BookRequestDialog
                          router.push(`/donation-requests/${request._id}`);
                        }}
                      >
                        <HandHeart className="mr-1 size-3.5" />
                        {isActing && action?.type === "book"
                          ? "Booking..."
                          : "Book"}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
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