"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import { authClient } from "@/lib/auth-client";
import { ConfirmDonationButton } from "@/components/ConfirmDonationButton";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface RequestSummary {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila?: string;
  bloodGroup: string;
  hospitalName: string;
  donationDate: string;
  donationTime: string;
  requestMessage?: string;
  status: string;
  contactNumber?: string;
}

interface RequestFilters {
  bloodGroup: string;
  district: string;
  status: string;
}

interface RequestsResponse {
  success: boolean;
  message?: string;
  data?: {
    requests: RequestSummary[];
    total: number;
  };
}

const LIMIT = 12;

const fieldClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-pink-500/50";

const labelClass = "mb-2 block text-sm font-medium text-muted-foreground";

const statusStyles: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600",
  inprogress: "bg-blue-500/10 text-blue-600",
  done: "bg-green-500/10 text-green-600",
  canceled: "bg-red-500/10 text-red-600",
};

function formatDate(date: string) {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function RequestSkeleton() {
  return (
    <div className="animate-pulse rounded-xl border border-border bg-card p-5">
      <div className="mb-4 h-5 w-2/3 rounded bg-muted" />
      <div className="mb-3 h-4 w-1/2 rounded bg-muted" />
      <div className="mb-3 h-4 w-3/4 rounded bg-muted" />
      <div className="h-8 w-24 rounded bg-muted" />
    </div>
  );
}

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<RequestSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const [filters, setFilters] = useState<RequestFilters>({
    bloodGroup: "",
    district: "",
    status: "",
  });

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchRequests = useCallback(async () => {
    // Defer state updates so the effect only starts the async request.
    await Promise.resolve();
    setLoading(true);
    setError(null);

    let active = true;

    try {
      const params = new URLSearchParams();

      params.set("limit", String(LIMIT));
      params.set("skip", String((page - 1) * LIMIT));

      if (filters.bloodGroup) {
        params.set("bloodGroup", filters.bloodGroup);
      }

      if (filters.district.trim()) {
        params.set("district", filters.district.trim());
      }

      if (filters.status) {
        params.set("status", filters.status);
      }

      const response = await api.get<RequestsResponse>(
        `/requests?${params.toString()}`,
      );

      if (!active) return;

      const result = response.data;

      if (!result?.success) {
        throw new Error(result?.message || "Failed to fetch requests.");
      }

      setRequests(result.data?.requests ?? []);
      setTotal(result.data?.total ?? 0);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while loading requests.";

      if (active) {
        setError(message);
        setRequests([]);
        setTotal(0);
      }
    } finally {
      if (active) setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchRequests();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchRequests]);

  const handleFilterChange = (name: keyof RequestFilters, value: string) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPage(1);
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-8">
          <Link
            href="/"
            className="text-sm font-medium text-pink-500 transition hover:text-pink-400"
          >
            ← Back to Home
          </Link>

          <h1 className="mb-2 mt-4 text-2xl font-bold text-foreground sm:text-3xl">
            Donation Requests
          </h1>

          <p className="text-sm text-muted-foreground">
            Find people who need blood donations and help save lives.
          </p>
        </header>

        {/* Filters */}
        <section className="mb-8 rounded-xl border border-border bg-card p-4 sm:p-6">
          <h2 className="mb-4 font-semibold text-foreground">
            Filter Requests
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="bloodGroup" className={labelClass}>
                Blood Group
              </label>

              <select
                id="bloodGroup"
                value={filters.bloodGroup}
                onChange={(e) =>
                  handleFilterChange("bloodGroup", e.target.value)
                }
                className={fieldClass}
              >
                <option value="">All blood groups</option>

                {BLOOD_GROUPS.map((group: string) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="district" className={labelClass}>
                District
              </label>

              <input
                id="district"
                type="text"
                value={filters.district}
                onChange={(e) => handleFilterChange("district", e.target.value)}
                className={fieldClass}
                placeholder="Search district..."
              />
            </div>

            <div>
              <label htmlFor="status" className={labelClass}>
                Status
              </label>

              <select
                id="status"
                value={filters.status}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className={fieldClass}
              >
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="inprogress">In Progress</option>
                <option value="done">Completed</option>
                <option value="canceled">Canceled</option>
              </select>
            </div>
          </div>
        </section>

        {/* Results heading */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Available Requests</h2>

          {!loading && (
            <span className="text-sm text-muted-foreground">
              {total} requests found
            </span>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <RequestSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6 text-center">
            <p className="mb-3 text-sm text-red-500">{error}</p>

            <Button onClick={() => void fetchRequests()}>Try Again</Button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && requests.length === 0 && (
          <div className="rounded-xl border border-border bg-card px-5 py-16 text-center">
            <h3 className="mb-2 text-lg font-semibold text-foreground">
              No donation requests found
            </h3>

            <p className="mb-5 text-sm text-muted-foreground">
              Try changing your filters or check back later.
            </p>

            <Button
              variant="outline"
              onClick={() => {
                setFilters({
                  bloodGroup: "",
                  district: "",
                  status: "",
                });
                setPage(1);
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Requests */}
        {!loading && !error && requests.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {requests.map((request) => (
                <article
                  key={request._id}
                  className="flex flex-col rounded-xl border border-border bg-card p-5 transition hover:border-pink-500/40 hover:shadow-md"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {request.recipientName}
                      </h3>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {request.recipientDistrict}
                        {request.recipientUpazila
                          ? `, ${request.recipientUpazila}`
                          : ""}
                      </p>
                    </div>

                    <span className="rounded-lg bg-red-500/10 px-3 py-1.5 text-sm font-bold text-red-500">
                      {request.bloodGroup}
                    </span>
                  </div>

                  <div className="mb-4 space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Hospital</p>
                      <p className="font-medium text-foreground">
                        {request.hospitalName}
                      </p>
                    </div>

                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Donation Date
                        </p>
                        <p className="font-medium text-foreground">
                          {formatDate(request.donationDate)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          Donation Time
                        </p>
                        <p className="font-medium text-foreground">
                          {request.donationTime}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                        statusStyles[request.status.toLowerCase()] ??
                        "bg-muted text-muted-foreground"
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>

                  {request.contactNumber ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {user?.id ? request.contactNumber : "Log in to view"}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Log in to view
                    </p>
                  )}

                  <div className="mt-auto border-t border-border pt-4 flex flex-col gap-2">
                    <Link
                      href={`/donation-requests/${request._id}`}
                      className="text-sm font-semibold text-pink-500 transition hover:text-pink-400"
                    >
                      View Details →
                    </Link>
                    {request.status === "pending" && (
                      <ConfirmDonationButton requestId={request._id} />
                    )}
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </Button>

                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
