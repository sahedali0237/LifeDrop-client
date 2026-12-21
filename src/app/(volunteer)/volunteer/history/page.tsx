"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { toast } from "sonner";

export default function VolunteerHistoryPage() {
  const router = useRouter();

  const { data: session } = useStore(authClient.$store.atoms.session);
  const user = session?.user ?? null;

  useEffect(() => {
    if (!user) {
      router.push("/sign-in");
      router.refresh();
    }
  }, [user, router]);

  if (!user) return null;

  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get("/dashboard/all-requests");
      if (res?.data?.success) {
        setHistory(res.data.data?.requests || []);
      }
    } catch (err) {
      setError("Failed to load history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user?.role]);

  if (user?.role !== "volunteer") {
    toast.error("Access denied: Volunteer routes only.");
    router.push("/dashboard");
    return null;
  }

  return (
    <div className="p-4 sm:p-6">
      <h2 className="mb-4 text-2xl font-bold text-[#0f0a14] dark:text-white">
        History
      </h2>

      {error && (
        <div className="bg-red-100 text-red-800 rounded-xl p-4 mb-6">
          <p>{error}</p>
        </div>
      )}

      {!loading && history.length > 0 ? (
        <div className="space-y-4">
          {history.map((req, index) => (
            <div
              key={req._id || index}
              className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <p className="font-medium text-sm text-foreground">
                    Request ID: {req._id?.slice(0, 8) || "N/A"}
                  </p>
                  <p className="text-xs text-muted-foreground/60">
                    Donation Date: {req.donationDate ? new Date(req.donationDate).toLocaleDateString() : "N/A"}
                  </p>
                </div>

                <div className="text-right sm:text-right">
                  <p className="font-medium text-sm text-foreground">
                    Status: {req.status}
                  </p>
                  <p className="text-xs text-muted-foreground/60">
                    Created: {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <Calendar className="size-6 mx-auto mb-3 text-muted-opacity" />
          <p className="text-muted-foreground/60">No history found.</p>
        </div>
      )}
    </div>
  );
}