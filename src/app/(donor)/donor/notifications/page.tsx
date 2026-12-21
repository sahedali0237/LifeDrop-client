"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bell, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { toast } from "sonner";

export default function DonorNotificationsPage() {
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
  const [notifications, setNotifications] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      // Try to fetch notifications - use a generic endpoint or dashboard summary
      const res = await api.get("/dashboard/donor-summary");
      if (res?.data?.success) {
        setNotifications(res.data.data?.requests || []);
      }
    } catch (err) {
      setError("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user?.role]);

  if (user?.role !== "donor") {
    toast.error("Access denied: Donor routes only.");
    router.push("/dashboard");
    return null;
  }

  return (
    <div className="p-4 sm:p-6">
      <h2 className="mb-4 text-2xl font-bold text-[#0f0a14] dark:text-white">
        Notifications
      </h2>

      {error && (
        <div className="bg-red-100 text-red-800 rounded-xl p-4 mb-6">
          <p>{error}</p>
        </div>
      )}

      {!loading && notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map((notif, index) => (
            <div
              key={notif._id || index}
              className="border rounded-lg p-4 sm:p-6 bg-card transition-colors duration-200 hover:bg-muted/50"
            >
              <div className="flex items-start gap-3">
                <Bell className="size-5 flex-shrink-0 text-pink-500 mt-1" aria-hidden="true" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground">
                    {notif.requestMessage || "New notification"}
                  </p>
                  <p className="text-xs text-muted-foreground/60">
                    {notif.createdAt ? new Date(notif.createdAt).toLocaleString() : "Just now"}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-12 text-center">
          <Bell className="size-6 mx-auto mb-3 text-muted-opacity" />
          <p className="text-muted-foreground/60">No notifications.</p>
        </div>
      )}
    </div>
  );
}