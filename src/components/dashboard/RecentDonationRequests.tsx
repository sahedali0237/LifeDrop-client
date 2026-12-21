"use client";

import { useState } from "react";
import Link from "next/link";
import { Droplet, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Change these to your real routes.
const ROUTES = {
  myRequests: "/dashboard/my-donation-requests",
  createRequest: "/dashboard/create-donation-request",
  edit: (id: string) => `/dashboard/my-donation-requests/${id}/edit`,
};

export interface DonationRequest {
  _id?: string;
  recipientName?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  hospitalName?: string;
  fullAddress?: string;
  requestMessage?: string;
  donationDate?: string;
  donationTime?: string;
  createdAt?: string;
  bloodGroup?: string;
  status?: string;
}

const STATUS_STYLES: Record<string, string> = {
  pending:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  inprogress:
    "bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300",
  done: "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300",
  canceled: "bg-muted text-muted-foreground",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Completed",
  canceled: "Canceled",
};

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status?: string }) {
  const key = (status || "").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        STATUS_STYLES[key] || "bg-muted text-muted-foreground",
      )}
    >
      {STATUS_LABELS[key] || status || "Unknown"}
    </span>
  );
}

// Only requests that haven't started can be edited.
const canEdit = (request: DonationRequest) =>
  Boolean(request._id) && (request.status || "").toLowerCase() === "pending";

function Detail({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm text-foreground">{value}</dd>
    </div>
  );
}

export function RecentDonationRequests({
  requests = [],
  limit = 3,
}: {
  requests?: DonationRequest[];
  limit?: number;
}) {
  const [selected, setSelected] = useState<DonationRequest | null>(null);
  const visible = requests.slice(0, limit);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-foreground">
          Recent donation requests
        </h2>
        {requests.length > 0 && (
          <Link
            href={ROUTES.myRequests}
            className="text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View all
          </Link>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <Droplet
            className="size-6 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-foreground">
            No donation requests yet
          </p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Create your first request and it will show up here.
          </p>
          <Link
            href={ROUTES.createRequest}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
          >
            <Plus className="size-4" aria-hidden="true" />
            New donation request
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {visible.map((request, index) => {
            const location = [
              request.recipientDistrict,
              request.recipientUpazila,
            ]
              .filter(Boolean)
              .join(", ");
            const when = [
              formatDate(request.donationDate),
              request.donationTime,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <li
                key={request._id || index}
                className="grid items-center gap-3 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_auto_auto]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-sm font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
                    {request.bloodGroup || "?"}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {request.recipientName || "Unnamed recipient"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {location || "Location not provided"}
                    </p>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm text-foreground">{when}</p>
                  <p className="text-xs text-muted-foreground">
                    Created {formatDate(request.createdAt)}
                  </p>
                </div>

                <div>
                  <StatusBadge status={request.status} />
                </div>

                <div className="flex gap-1 md:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelected(request)}
                    className="rounded-md px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    View
                  </button>
                  {canEdit(request) && (
                    <Link
                      href={ROUTES.edit(request._id as string)}
                      className="rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Edit
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-red-50 text-sm font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-300">
                    {selected.bloodGroup || "?"}
                  </span>
                  {selected.recipientName || "Donation request"}
                </DialogTitle>
                <DialogDescription>
                  Created {formatDate(selected.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <StatusBadge status={selected.status} />
                  </dd>
                </div>
                <Detail
                  label="Donation date"
                  value={[
                    formatDate(selected.donationDate),
                    selected.donationTime,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                />
                <Detail
                  label="Location"
                  value={[selected.recipientDistrict, selected.recipientUpazila]
                    .filter(Boolean)
                    .join(", ")}
                />
                <Detail label="Hospital" value={selected.hospitalName} />
                <Detail label="Address" value={selected.fullAddress} />
              </dl>

              {selected.requestMessage && (
                <div>
                  <p className="text-xs text-muted-foreground">Message</p>
                  <p className="mt-0.5 text-sm text-foreground">
                    {selected.requestMessage}
                  </p>
                </div>
              )}

              {canEdit(selected) && (
                <div className="flex justify-end">
                  <Link
                    href={ROUTES.edit(selected._id as string)}
                    className="inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Edit request
                  </Link>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
