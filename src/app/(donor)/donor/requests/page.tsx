"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Eye, Edit, Trash, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { ProfileCompletionAlert } from "@/components/dashboard/ProfileCompletionAlert";

/**
 * Donation request form fields matching the backend schema
 */
interface DonationRequestFormValues {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  fullAddress?: string;
}

/**
 * Summary interface for a donation request listing
 */
interface DonationRequestSummary {
  _id: string;
  requesterId: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: string;
  createdAt: Date;
}

/**
 * Donation request create page
 * Professional LifeDrop red/white design form for donors to create requests
 * Includes view, edit, and cancel/delete functionality
 */
export default function DonorRequestsPage() {
  // All useState hooks called at top level in same order
  const [loading, setLoading] = useState(false);
  const [requests, setRequests] = useState<DonationRequestSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [formValues, setFormValues] = useState<DonationRequestFormValues>({
    recipientName: '',
    recipientDistrict: '',
    recipientUpazila: '',
    hospitalName: '',
    bloodGroup: '',
    donationDate: '',
    donationTime: '',
    requestMessage: '',
    fullAddress: '',
  });

  // All useStore calls called at top level in same order
  const { data: session } = useStore(authClient.$store.atoms.session);
  const user = session?.user ?? null;
  const { isComplete } = useStore(authClient.$store.atoms.profileCompletion) || { isComplete: false };

  const router = useRouter();

  if (!user) {
    router.push("/sign-in");
    router.refresh();
    return null;
  }

  // Profile completion check - always called consistently
  if (!isComplete) {
    return (
      <div className="min-h-screen p-4 sm:p-6">
        <ProfileCompletionAlert autoDismiss={false} />
        <div className="mt-6">
          <h2 className="mb-4 text-2xl font-bold text-[#0f0a14] dark:text-white">
            My Requests
          </h2>
          <p className="text-muted-foreground/60 text-sm">
            Complete your profile first to access the request creation feature.
          </p>
        </div>
      </div>
    );
  }

  const loadRequests = async () => {
    setLoading(true);
    try {
      const res = await authClient.api.get("/api/dashboard/donor-summary");
      if (res?.data?.success) {
        setRequests(res.data.data?.requests || []);
      }
    } catch (err) {
      setError("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError(null);

    try {
      const res = await authClient.api.post('/api/requests', {
        recipientName: formValues.recipientName,
        recipientDistrict: formValues.recipientDistrict,
        recipientUpazila: formValues.recipientUpazila,
        hospitalName: formValues.hospitalName,
        bloodGroup: formValues.bloodGroup,
        donationDate: formValues.donationDate,
        donationTime: formValues.donationTime,
        requestMessage: formValues.requestMessage,
        fullAddress: formValues.fullAddress,
      });

      if (res?.data?.success) {
        toast.success('Donation request created successfully');
        setIsCreating(false);
        router.push('/donor/requests');
        router.refresh();
      } else {
        toast.error(res.data?.message || 'Failed to create request');
        setIsCreating(false);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create request');
      setIsCreating(false);
    }
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormValues(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEdit = (req: DonationRequestSummary) => {
    setFormValues({
      recipientName: req.recipientName,
      recipientDistrict: req.recipientDistrict,
      recipientUpazila: req.recipientUpazila,
      hospitalName: req.hospitalName,
      bloodGroup: req.bloodGroup,
      donationDate: req.donationDate,
      donationTime: req.donationTime,
      requestMessage: req.requestMessage,
      fullAddress: req.fullAddress,
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async (reqId: string) => {
    setIsEditing(false);
    setError(null);

    try {
      const res = await authClient.api.patch(`/api/requests/${reqId}`, {
        recipientName: formValues.recipientName,
        recipientDistrict: formValues.recipientDistrict,
        recipientUpazila: formValues.recipientUpazila,
        hospitalName: formValues.hospitalName,
        bloodGroup: formValues.bloodGroup,
        donationDate: formValues.donationDate,
        donationTime: formValues.donationTime,
        requestMessage: formValues.requestMessage,
        fullAddress: formValues.fullAddress,
      });

      if (res?.data?.success) {
        toast.success('Request updated successfully');
        setIsEditing(false);
        router.push('/donor/requests');
        router.refresh();
      } else {
        toast.error(res.data?.message || 'Failed to update request');
        setIsEditing(false);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update request');
      setIsEditing(false);
    }
  };

  const handleCancel = async (reqId: string) => {
    setIsDeleting(true);

    const confirmed = window.confirm(
      'Are you sure you want to cancel this donation request? This will set the status to "canceled" and respect existing payment, funding, and assignment relationships.'
    );

    if (!confirmed) {
      setIsDeleting(false);
      return;
    }

    try {
      const res = await authClient.api.delete(`/api/requests/${reqId}`);

      if (res?.data?.success) {
        toast.success('Request canceled successfully');
        setIsDeleting(false);
        router.push('/donor/requests');
        router.refresh();
      } else {
        toast.error(res.data?.message || 'Failed to cancel request');
        setIsDeleting(false);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to cancel request');
      setIsDeleting(false);
    }
  };

  // Initialize requests on mount
  useEffect(() => {
    if (user?.role === "donor") {
      loadRequests();
    }
  }, []);

  if (user?.role !== "donor") {
    toast.error("Access denied: Donor routes only.");
    router.push("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      {/* Profile completion alert */}
      {isComplete === false && (
        <ProfileCompletionAlert autoDismiss={false} />
      )}

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm p-6 sm:p-8 max-w-2xl mx-auto">
        <h2 className="mb-6 text-2xl font-bold text-[#0f0a14] dark:text-white">
          {isCreating ? 'Creating Request...' : isEditing ? 'Editing Request...' : 'My Requests'}
        </h2>

        {error && (
          <div className="bg-red-100 text-red-800 rounded-xl p-4 mb-6 text-sm">
            <p>{error}</p>
          </div>
        )}

        {/* Create Request Section */}
        <div className="mb-6">
          <button
            onClick={() => {
              setFormValues({
                recipientName: '',
                recipientDistrict: '',
                recipientUpazila: '',
                hospitalName: '',
                bloodGroup: '',
                donationDate: '',
                donationTime: '',
                requestMessage: '',
                fullAddress: '',
              });
              setIsCreating(true);
            }}
            className="flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-primary-100 hover:text-primary-800 dark:hover:bg-gray-800 dark:text-white bg-white text-primary-700"
          >
            <Plus className="size-4" /> Create New Request
          </button>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {loading ? (
            <div className="my-8 text-center">
              <Info className="size-6 mx-auto mb-3 animate-spin" />
              <p className="text-muted-foreground/60">Loading requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="py-12 text-center">
              <Info className="size-6 mx-auto mb-3 text-muted-opacity" />
              <p className="text-muted-foreground/60">No donation requests found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((req, index) => {
                const statusColors: any = {
                  pending: { bg: "bg-pink-100/30", fg: "text-pink-400" },
                  inprogress: { bg: "bg-red-100/30", fg: "text-red-400" },
                  done: { bg: "bg-green-100/30", fg: "text-green-400" },
                  canceled: { bg: "bg-gray-100/30", fg: "text-gray-400" },
                };

                const statusClass = statusColors[req.status as keyof typeof statusColors];

                return (
                  <div
                    key={req._id}
                    className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50"
                    style={{
                      borderLeft: statusClass?.bg ? `4px solid ${statusClass.fg}` : 'none',
                    }}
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

      {/* Hospital and blood group */}
      <div className="text-right sm:text-right">
        <p className="font-medium text-sm text-foreground">
          {req.hospitalName}
        </p>
        <p className="text-xs text-muted-foreground/60">
          Blood Group: {req.bloodGroup}
        </p>
      </div>

      {/* Donation date and status */}
      <div className="text-right sm:text-right">
        <p className="font-medium text-sm text-foreground">
          {new Date(req.donationDate).toLocaleDateString()}
        </p>
        <p className="text-xs text-muted-foreground/60">
          Created: {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "Unknown"}
        </p>
      </div>

      {/* Status badge */}
      <div>
        <span
          className={cn(
            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
            statusClass?.bg || "bg-card/20",
            statusClass?.fg || "text-muted-foreground",
          )}
        >
          {req.status}
        </span>
      </div>

      {/* Actions */}
      <div className="mt-3 flex gap-2">
        {/* View details button */}
        <button
          onClick={() => {
            toast.info(`Request details: ${req.recipientName} - ${req.bloodGroup} ${req.status}`);
          }}
          className="flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-primary-100 hover:text-primary-800 dark:hover:bg-gray-800 text-primary-600"
        >
          <Eye className="size-3.5 mr-1" /> View
        </button>

        {/* Edit button - only for donor's own eligible requests */}
        {req.requesterId === user.id && req.status !== 'done' && req.status !== 'canceled' && (
          <button
            onClick={() => handleEdit(req)}
            className="flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-primary-100 hover:text-primary-800 dark:hover:bg-gray-800 text-primary-600"
          >
            <Edit className="size-3.5 mr-1" /> Edit
          </button>
        )}

        {/* Cancel/Delete button - only for donor's own requests */}
        {req.requesterId === user.id && (
          <button
            onClick={() => handleCancel(req._id)}
            className="flex-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-red-100 hover:text-red-800 text-red-600"
          >
            <Trash className="size-3.5 mr-1" /> Cancel
          </button>
        )}
      </div>
                    </div>
                  </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}