/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */

"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Plus, Eye, Edit, Trash, Info, X, Save, HandHeart } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { toast } from "sonner";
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

export default function AdminCreateRequestPage() {
  const router = useRouter();
  const [editId, setEditId] = useState<string | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const sp = useSearchParams();
    setEditId(sp.get("editId"));
  }, []);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as any;
  const userId = user?.id;
  const userRole = user?.role;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [action, setAction] = useState<{
    id: string;
    type: "book" | "cancel";
  } | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formValues, setFormValues] =
    useState<DonationRequestFormValues>(initialFormValues);

  const [filters, setFilters] = useState<{
    bloodGroup: string;
    status: string;
  }>({
    bloodGroup: "",
    status: "",
  });
  const [districtInput, setDistrictInput] = useState("");
  const [debouncedDistrict, setDebouncedDistrict] = useState("");

  // Auth + role protection for admin
  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      router.replace("/sign-in");
      return;
    }

    // Admins can access this page; donors/volunteers are redirected
    if (userRole !== "admin") {
      toast.error("Access denied: Admin routes only.");
      router.replace("/dashboard");
    }
  }, [isPending, userId, userRole, router]);

  // Debounce the district filter
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDistrict(districtInput.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [districtInput]);

  // Load existing request if editing
  useEffect(() => {
    if (!editId) return;

    api
      .get(`/requests/${editId}`)
      .then((res) => {
        const payload = res.data?.data;
        const request =
          payload && "request" in payload ? payload.request : payload;

        if (!res.data?.success || !request) {
          throw new Error(res.data?.message || "Request not found.");
        }

        setEditingId(editId);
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
      })
      .catch((err: unknown) =>
        toast.error(getErrorMessage(err, "Could not load that request.")),
      );
  }, [editId]);

  const getErrorMessage = (error: unknown, fallback: string): string => {
    if (typeof error === "object" && error !== null) {
      const serverMessage = (
        error as { response?: { data?: { message?: unknown } } }
      ).response?.data?.message;

      if (typeof serverMessage === "string" && serverMessage) {
        return serverMessage;
      }
    }

    return error instanceof Error && error.message ? error.message : fallback;
  };

  const todayLocal = () => new Date().toLocaleDateString("en-CA");

  const openEditForm = useCallback((request?: DonationRequestSummary | null) => {
    setEditingId(request?._id ?? null);
    setFormValues({
      recipientName: request?.recipientName ?? "",
      recipientDistrict: request?.recipientDistrict ?? "",
      recipientUpazila: request?.recipientUpazila ?? "",
      hospitalName: request?.hospitalName ?? "",
      bloodGroup: request?.bloodGroup ?? "",
      donationDate: request?.donationDate?.slice(0, 10) ?? "",
      donationTime: request?.donationTime ?? "",
      requestMessage: request?.requestMessage ?? "",
      fullAddress: request?.fullAddress ?? "",
      contactNumber: request?.contactNumber ?? "",
    });
    setIsFormOpen(true);
  }, []);

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormValues(initialFormValues);
    // Drop ?editId from the URL so a refresh doesn't reopen the form
    if (editId) router.replace(pathname);
  };

  const handleFieldChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;
    setFormValues((previous) => ({ ...previous, [name]: value }));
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

    const contactNumberRegex = /^(?:\+88)?01[3-9][0-9]{8}$/;
    if (!contactNumberRegex.test(payload.contactNumber)) {
      toast.error(
        "Please enter a valid phone number. Format: 01XXXXXXXXX or +8801XXXXXXXXX",
      );
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = editingId
        ? await api.patch<{ success: boolean; message?: string }>(
            `/requests/${editingId}`,
            {
              ...payload,
              requesterId: userId,
              requesterName: user.email || user.name || 'Admin',
              requesterEmail: user.email || '',
              status: 'pending',
            }
          )
        : await api.post<{ success: boolean; message?: string }>("/requests", {
            ...payload,
            requesterId: userId,
            requesterName: user.email || user.name || 'Admin',
            requesterEmail: user.email || '',
            status: 'pending',
          });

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

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: String(12),
        skip: String(0),
      });

      if (filters.bloodGroup) params.set("bloodGroup", filters.bloodGroup);
      if (debouncedDistrict) params.set("district", debouncedDistrict);
      if (filters.status) params.set("status", filters.status);

      const res = await api.get<{ success: boolean; data: any }>(
        `/requests?${params.toString()}`,
      );

      if (!res.data?.success) {
        throw new Error((res.data as { message?: string }).message || "Failed to fetch requests.");
      }
    } catch (err) {
      toast.error("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name: keyof { bloodGroup: string; status: string }, value: string) => {
    setFilters((previous) => ({ ...previous, [name]: value }));
  };

  if (isPending) {
    return (
      <div className="min-h-screen p-6 text-center text-muted-foreground">
        Loading account...
      </div>
    );
  }

  if (!userId || userRole !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="mx-auto max-w-5xl">
        {/* Page header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {editingId ? "Edit Donation Request" : "Create Donation Request"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {editingId ? "Modify an existing request" : "Create a new blood donation request"}
            </p>
          </div>

          <Button
            onClick={closeForm}
            className="bg-white text-foreground hover:bg-muted"
          >
            <X className="mr-2 size-4" />
            Close
          </Button>
        </div>

        {/* Create / Edit form */}
        {isFormOpen && (
          <div className="mb-8 rounded-xl border border-background bg-card p-5 sm:p-7">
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

        {/* Filters (only when editing, to find the request again) */}
        {!editingId && (
          <div className="mb-6 grid gap-3 rounded-xl border border-background bg-card p-4 sm:grid-cols-3">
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
              <option value="canceled">Cancelled</option>
            </select>
          </div>
        )}

        {/* Request list (only when editing to select existing request) */}
        {editingId && (
          <div className="mb-6">
            <h2 className="mb-3 text-sm font-medium text-foreground">
              Select existing request to edit
            </h2>
            <p className="text-xs text-muted-foreground">
              Loading your existing request...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}