"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Folder, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { dashboard } from "@/lib/api/client";
interface DonationRequest {
  _id?: string;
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

export default function MyRequestsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | { role?: string; name?: string; email?: string }
    | undefined;

  const userRole = user?.role ?? "donor";

  const [data, setData] = useState<PageData>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isPending) return;

    if (!user || userRole !== "donor") {
      router.replace("/dashboard");
      return;
    }

    async function loadData() {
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
    }

    loadData();
  }, [user, userRole, isPending, router]);

  if (isPending || loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading your requests...
        </p>
      </div>
    );
  }

  if (!user || userRole !== "donor") {
    return null;
  }

  const { donorSummary } = data;
  const requests = donorSummary?.requests ?? [];

  const statusStyles = {
    pending: "bg-yellow-100 text-yellow-800",
    inprogress: "bg-blue-100 text-blue-800",
    done: "bg-green-100 text-green-800",
    canceled: "bg-red-100 text-red-800",
  };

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
                  <th className="p-3 text-left text-sm font-medium text-foreground">
                    Recipient
                  </th>

                  <th className="p-3 text-left text-sm font-medium text-foreground">
                    Blood Group
                  </th>

                  <th className="p-3 text-left text-sm font-medium text-foreground">
                    Status
                  </th>

                  <th className="p-3 text-left text-sm font-medium text-foreground">
                    Date
                  </th>

                  <th className="p-3 text-left text-sm font-medium text-foreground">
                    Actions
                  </th>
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
                        {req.status === "inprogress"
                          ? "In Progress"
                          : req.status}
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
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/dashboard/my-donation-requests/${req._id}`,
                          )
                        }
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        View Details
                      </button>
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
              No donation requests yet. Create your first donation request to
              get started.
            </p>
          </div>
        )}
      </div>
  );
}
