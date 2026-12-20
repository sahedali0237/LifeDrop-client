"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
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

function DonationRequestDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [request, setRequest] = useState<RequestDetail | null>(null);

  useEffect(() => {
    if (!id) {
      return;
    }

    const fetchRequest = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get<{
          success: boolean;
          data: RequestDetail;
          message?: string;
        }>(`/requests/${id}`);

        if (res.data?.success && res.data.data) {
          setRequest(res.data.data);
        } else {
          setError(res.data?.message || "Request not found");
        }
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch donation request",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRequest();
  }, [id]);

  if (loading) {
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
            onClick={() => router.back()}
            className="mt-4 bg-pink-600 text-white hover:bg-pink-700"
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
            <div>
              <p className="text-sm text-muted-foreground">Recipient Name</p>
              <p className="text-lg font-medium text-foreground">
                {request.recipientName}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">District</p>
              <p className="text-lg font-medium text-foreground">
                {request.recipientDistrict}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Upazila</p>
              <p className="text-lg font-medium text-foreground">
                Not specified
              </p>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Hospital</p>
              <p className="text-lg font-medium text-foreground">
                {request.hospitalName}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Blood Group</p>
              <p className="text-lg font-medium text-foreground">
                {request.bloodGroup}
              </p>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Donation Date</p>
              <p className="text-lg font-medium text-foreground">
                {request.donationDate}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Donation Time</p>
              <p className="text-lg font-medium text-foreground">
                {request.donationTime}
              </p>
            </div>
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

          <div className="mt-6 border-t border-border pt-6">
            <p className="mb-2 text-sm text-muted-foreground">Status</p>

            <span className="inline-flex rounded-full bg-pink-100 px-4 py-2 text-sm font-medium capitalize text-pink-700 dark:bg-pink-950 dark:text-pink-300">
              {request.status}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function DonationRequestDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background p-4 sm:p-6">
          <div className="mx-auto max-w-2xl animate-pulse space-y-4">
            <div className="h-5 w-40 rounded bg-muted" />
            <div className="h-64 rounded-lg border border-border bg-card" />
          </div>
        </main>
      }
    >
      <DonationRequestDetailContent />
    </Suspense>
  );
}
