"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Droplet } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { BookRequestDialog } from "@/components/BookRequestDialog";
import { Check, Trash } from "lucide-react";
import { ConfirmDonationButton } from "@/components/ConfirmDonationButton";

type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

interface RequestDetail {
  _id: string;
  requesterId?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila?: string;
  bloodGroup: string;
  hospitalName: string;
  fullAddress?: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: RequestStatus;
  donorId?: string | null;
  donorName?: string;
  donorEmail?: string;
  donorPhone?: string;
  contactNumber?: string;
}

interface SessionUser {
  id?: string;
  role?: string;
}

interface BookResponse {
  success: boolean;
  data?: Pick<
    RequestDetail,
    "donorId" | "donorName" | "donorEmail" | "donorPhone"
  >;
  message?: string;
}

const statusStyles: Record<RequestStatus, string> = {
  pending:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
  inprogress: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  done: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  canceled: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

const statusLabels: Record<RequestStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

const PHONE_ERROR = "Invalid phone number. Expected format: 01XXXXXXXXX";
const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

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

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-lg font-medium text-foreground">
        {value || "Not specified"}
      </p>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-5 w-40 rounded bg-muted" />
          <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <div className="mb-6 h-8 w-48 rounded bg-muted" />
            <div className="space-y-5">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-6 w-40 rounded bg-muted" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DonationRequestDetailPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <RequestDetailContent />
    </Suspense>
  );
}

function RequestDetailContent() {
  const { id } = useParams<{ id: string }>();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [request, setRequest] = useState<RequestDetail | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBook, setShowBook] = useState(false);
  const [phoneValue, setPhoneValue] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    const fetchRequest = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get<{
          success: boolean;
          data: RequestDetail;
          message?: string;
        }>(`/requests/${id}`);

        if (cancelled) return;

        if (res.data?.success && res.data.data) {
          setRequest(res.data.data);
        } else {
          setError(res.data?.message || "Request not found");
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(err, "Failed to fetch donation request"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void fetchRequest();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDialogChange = (open: boolean) => {
    setShowBook(open);
    if (!open) {
      setPhoneValue("");
      setPhoneError(null);
    }
  };

  const handleBook = async () => {
    if (!request) return;

    if (!phoneRegex.test(phoneValue)) {
      setPhoneError(PHONE_ERROR);
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.patch<BookResponse>(
        `/requests/${request._id}/book`,
        { phone: phoneValue },
      );

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to book request.");
      }

      toast.success(
        "Request booked successfully! Status changed to in progress.",
      );
      handleDialogChange(false);
      setRequest((prev) =>
        prev
          ? {
              ...prev,
              status: "inprogress",
              donorId: res.data?.data?.donorId,
              donorName: res.data?.data?.donorName,
              donorEmail: res.data?.data?.donorEmail,
              donorPhone: res.data?.data?.donorPhone,
            }
          : prev,
      );
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "Failed to book request."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || sessionPending) {
    return <DetailSkeleton />;
  }

  if (error || !request) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-6">
        <div className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-6">
          <h2 className="mb-2 text-lg font-semibold text-foreground">
            {error ? "Unable to load request" : "Request not found"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {error ||
              "The donation request you are looking for does not exist."}
          </p>
          <Button
            render={<Link href="/donation-requests" />}
            className="mt-4 bg-pink-600 text-white hover:bg-pink-700"
          >
            Back to Requests
          </Button>
        </div>
      </main>
    );
  }

  const isOwner = !!user && request.requesterId === user.id;
  const canBook =
    !!user && user.role === "donor" && !isOwner && request.status === "pending";

  const canManage =
    !!user &&
    (request?.requesterId === user.id ||
      user.role === "volunteer" ||
      user.role === "admin");

  let bookingMessage: string | null = null;
  if (!user) {
    bookingMessage = "Sign in to donate.";
  } else if (isOwner) {
    bookingMessage = "You can't book your own request.";
  } else if (user.role !== "donor") {
    bookingMessage = "Only donors can book a request.";
  } else if (request.status !== "pending") {
    bookingMessage = "This request is no longer available for booking.";
  }

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-2 text-pink-500 transition-colors hover:text-pink-400"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back to All Requests
          </Link>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold text-foreground">
            Request Details
          </h2>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
            <Detail label="Recipient Name" value={request.recipientName} />
            <Detail label="District" value={request.recipientDistrict} />
            <Detail label="Upazila" value={request.recipientUpazila} />
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Detail label="Hospital" value={request.hospitalName} />
            <Detail label="Blood Group" value={request.bloodGroup} />
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Detail
              label="Donation Date"
              value={formatDate(request.donationDate)}
            />
            <Detail label="Donation Time" value={request.donationTime} />
          </div>

          {request.requestMessage && (
            <div className="mb-6 border-t border-border pt-6">
              <p className="mb-2 text-sm text-muted-foreground">
                Request Message
              </p>
              <p className="break-words font-medium text-foreground">
                {request.requestMessage}
              </p>
            </div>
          )}

          <div className="mb-6">
            <p className="mb-1 text-sm text-muted-foreground">Status</p>
            <span
              className={cn(
                "inline-block rounded-full px-3 py-1 text-sm font-medium",
                statusStyles[request.status],
              )}
            >
              {statusLabels[request.status] ?? request.status}
            </span>
          </div>

          {request.status === "inprogress" && request.donorName && (
            <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900 dark:bg-blue-950">
              <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
                <strong>Booked by:</strong> {request.donorName}
              </p>
              {request.donorEmail && (
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  {request.donorEmail}
                </p>
              )}
              {request.donorPhone && (
                <p className="text-xs text-blue-600 dark:text-blue-400">
                  <a href={`tel:${request.donorPhone}`}>{request.donorPhone}</a>
                </p>
              )}
            </div>
          )}
          {request.status === "pending" && !request.donorId && (
            <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-900 dark:bg-green-950">
              <ConfirmDonationButton requestId={request._id} />
            </div>
          )}
          {request.contactNumber && (
            <p className="text-xs text-blue-600 dark:text-blue-400">
              {user?.id ? request.contactNumber : "Log in to view"}
            </p>
          )}

          {canManage && (
            <div className="mt-4 border-t border-border pt-4">
              <p className="text-sm text-muted-foreground">Manage request</p>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {canBook && (
                  <BookRequestDialog
                    open={showBook}
                    onOpenChange={handleDialogChange}
                    requestId={request._id}
                    requesterId={request.requesterId ?? ""}
                  />
                )}
                {user.role === "volunteer" || user.role === "admin" ? (
                  <>
                    <button
                      className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10 text-foreground"
                      onClick={() => toast.info('Mark as done')}
                    >
                      Done
                    </button>
                    <button
                      className="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:bg-pink-100 dark:hover:bg-white/10 text-foreground"
                      onClick={() => toast.info('Mark as canceled')}
                    >
                      Canceled
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          )}

          {request.status === "pending" && !request.donorId && canManage && (
            <div className="mt-6 border-t border-border pt-6">
              <ConfirmDonationButton requestId={request._id} />
            </div>
          )}

          {request.status !== "pending" || request.donorId ? null : (
            <div className="mt-6 border-t border-border pt-6">
              {canBook ? (
                <BookRequestDialog
                  open={showBook}
                  onOpenChange={handleDialogChange}
                  requestId={request._id}
                  requesterId={request.requesterId ?? ""}
                />
              ) : (
                bookingMessage && (
                  <p className="text-sm text-muted-foreground">
                    {bookingMessage}
                  </p>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}