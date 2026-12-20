"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";

interface RequestDetail {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  bloodGroup: string;
  hospitalName: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: string;
}

export default function DonationRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [request, setRequest] = useState<RequestDetail | null>(null);

  // Fetch request by ID
  useEffect(() => {
    if (!id) {
      setError("Request ID is required");
      setLoading(false);
      return;
    }

    ;(async () => {
      try {
        const res = await api.get<{ success: boolean; data: RequestDetail }>(
          `/requests/${id}`
        );

        if (res.data?.success) {
          setRequest(res.data.data);
        } else {
          setError(res.data?.message || "Request not found");
        }
      } catch (err: any) {
        setError(err?.message || "Failed to fetch request");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-6">
        <div className="mx-auto max-w-2xl">
          <div className="flex justify-center my-8">
            <Skeleton className="size-6 mx-auto mb-3 animate-spin" />
            <Skeleton className="size-36 mx-auto animate-spin border-radius-md" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-6">
        <div className="mx-auto max-w-2xl">
          <div className="bg-red-100 text-red-800 rounded-xl p-6">
            <p className="text-sm">{error}</p>
            <Button
              onClick={() => router.back()}
              className="mt-4 w-full py-2 bg-pink-600 text-white rounded-lg"
            >
              Back to Requests
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (!request) {
    return (
      <main className="min-h-screen bg-background p-4 sm:p-6">
        <div className="mx-auto max-w-2xl">
          <div className="text-center">
            <h3 className="mb-2 text-lg font-medium text-foreground">
              Request not found
            </h3>
            <p className="text-muted-foreground/60">
              The donation request you are looking for does not exist.
            </p>
          </div>
          <Button
            onClick={() => router.back()}
            className="mt-4 w-full py-2 bg-pink-600 text-white rounded-lg"
          >
            Back to Requests
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        {/* Back link */}
        <div className="mb-6">
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-2 text-pink-400 transition-colors hover:text-pink-300"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Back to All Requests
          </Link>
        </div>

        {/* Request Detail Card */}
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <h2 className="mb-6 text-2xl font-bold text-[#0f0a14] dark:text-white">
            Request Details
          </h2>

          {/* Recipient Information */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 mb-6">
            <div>
              <p className="text-sm text-muted-foreground/60">Recipient Name</p>
              <p className="font-medium text-lg text-foreground">
                {request.recipientName}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground/60">District</p>
              <p className="font-medium text-lg text-foreground">
                {request.recipientDistrict}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground/60">Upazila</p>
              <p className="font-medium text-lg text-foreground">
                Not specified
              </p>
            </div>
          </div>

          {/* Hospital and Blood Group */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-6">
            <div>
              <p className="text-sm text-muted-foreground/60">Hospital</p>
              <p className="font-medium text-lg text-foreground">
                {request.hospitalName}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground/60">Blood Group</p>
              <p className="font-medium text-lg text-foreground">
                {request.bloodGroup}
              </p>
            </div>
          </div>

          {/* Donation Date and Time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-6">
            <div>
              <p className="text-sm text-muted-foreground/60">Donation Date</p>
              <p className="font-medium text-lg text-foreground">
                {request.donationDate}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground/60">Donation Time</p>
              <p className="font-medium text-lg text-foreground">
                {request.donationTime}
              </p>
            </div>
          </div>

          {/* Request Message */}
          {request.requestMessage && (
            <div className="mb-6 pt-6 border-t border-border">
              <p className="text-sm text-muted-foreground/60">Request Message</p>
              <p className="font-medium text-wrap break-words">
                {request.requestMessage}
              </p>
            </div>
          )}

          {/* Status Badge */}
          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-sm text-muted-foreground/60">Status</p>
            <span
              className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium"
            >
              {request.status}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}