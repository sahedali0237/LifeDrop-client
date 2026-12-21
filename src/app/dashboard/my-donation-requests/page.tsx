"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Folder, CheckCircle, Edit, Trash, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";

interface DonationRequest {
  _id?: string;
  requesterId?: string;
  requesterName?: string;
  requesterEmail?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string | Date;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  donorId?: string | null;
  donorName?: string;
  donorEmail?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface DonorSummary {
  total: number;
  inprogress: number;
  done: number;
  requests?: DonationRequest[];
}

interface PageData {
  donorSummary?: DonorSummary;
}

const statusStyles: Record<DonationRequest["status"], string> = {
  pending: "bg-yellow-100 text-yellow-800",
  inprogress: "bg-blue-100 text-blue-800",
  done: "bg-green-100 text-green-800",
  canceled: "bg-red-100 text-red-800",
};

export default function MyRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | { id?: string; role?: string; name?: string; email?: string }
    | undefined;

  const userId = user?.id;
  const userRole = user?.role ?? "donor";

  const [data, setData] = useState<PageData>({});
  const [loading, setLoading] = useState(true);
  const [deletePending, setDeletePending] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const res = await dashboard.donorSummary();
      const body = res.data as {
        success: boolean;
        data?: DonorSummary;
      };

      if (body?.success && body.data) {
        setData({ donorSummary: body.data });
      }
    } catch (err: unknown) {
      console.error("Failed to load my requests:", err);
      toast.error("Failed to load your requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!userId || userRole !== "donor") {
      router.replace("/dashboard");
      return;
    }

    const loadTimeout = window.setTimeout(() => {
      void loadData();
    }, 0);

    return () => window.clearTimeout(loadTimeout);
  }, [userId, userRole, isPending, router, loadData]);

  const handleDelete = async (requestId?: string) => {
    if (!requestId) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel this donation request?",
    );
    if (!confirmed) return;

    setDeletePending(true);

    try {
      const res = await dashboard.deleteRequest(requestId);
      const body = res.data as { success?: boolean; message?: string };

      if (!body?.success) {
        throw new Error(body?.message || "Failed to cancel request.");
      }

      toast.success("Donation request canceled successfully.");
      await loadData();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to cancel request.";
      toast.error(message);
    } finally {
      setDeletePending(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading your requests...
        </p>
      </div>
    );
  }

  if (!userId || userRole !== "donor") {
    return null;
  }

  const requests = data.donorSummary?.requests ?? [];

  return (
    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <Folder className="size-4 text-foreground" aria-hidden="true" />
        <h2 className="text-lg font-medium text-foreground">
          My Donation Requests
        </h2>
      </div>

      {requests.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["Recipient", "Blood Group", "Status", "Date", "Actions"].map(
                  (h) => (
                    <th
                      key={h}
                      className="p-3 text-left text-sm font-medium text-foreground"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody>
              {requests.map((req, index) => (
                <tr
                  key={req._id ?? index}
                  className="border-b border-border last:border-0"
                >
                  <td className="p-3">
                    <div className="font-medium text-foreground">
                      {req.recipientName}
                    </div>
                    {req.hospitalName && (
                      <div className="text-xs text-muted-foreground">
                        {req.hospitalName}
                      </div>
                    )}
                  </td>

                  <td className="p-3">
                    <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                      {req.bloodGroup}
                    </span>
                  </td>

                  <td className="p-3">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize",
                        statusStyles[req.status],
                      )}
                    >
                      {req.status === "inprogress" ? "In Progress" : req.status}
                    </span>
                  </td>

                  <td className="p-3">
                    <p className="text-sm text-foreground">
                      {new Date(req.donationDate).toLocaleDateString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {req.donationTime}
                    </p>
                  </td>

                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={!req._id}
                        onClick={() =>
                          router.push(
                            `/dashboard/my-donation-requests/${req._id}`,
                          )
                        }
                      >
                        <Eye className="mr-1 size-3.5" />
                        View
                      </Button>

                      {req.requesterId === userId && (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!req._id}
                            onClick={() =>
                              // TODO: confirm this is your real edit route
                              router.push(
                                `/dashboard/my-donation-requests/${req._id}/edit`,
                              )
                            }
                          >
                            <Edit className="mr-1 size-3.5" />
                            Edit
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                            disabled={
                              deletePending ||
                              !req._id ||
                              req.status === "canceled"
                            }
                            onClick={() => handleDelete(req._id)}
                          >
                            <Trash className="mr-1 size-3.5" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg bg-muted/50 p-6 text-center sm:p-8">
          <CheckCircle
            className="mx-auto mb-3 size-8 text-primary opacity-50"
            aria-hidden="true"
          />
          <p className="text-muted-foreground">
            No donation requests yet. Create your first donation request to get
            started.
          </p>
        </div>
      )}
    </div>
  );
}
