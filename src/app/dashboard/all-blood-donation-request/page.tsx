"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { DonationRequestsTable } from "../components/DonationRequestsTable";

/**
 * Global donation request management page.
 * - Admin: view, edit, delete, update status.
 * - Volunteer: view + update status only.
 * Donors are redirected away.
 */
export default function AllBloodDonationRequestPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const role = user?.role;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (role !== "admin" && role !== "volunteer") {
      toast.error("Access denied: Admin or Volunteer only.");
      router.replace("/dashboard");
    }
  }, [isPending, user, role, router]);

  if (isPending || (role !== "admin" && role !== "volunteer")) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="mr-2 size-5 animate-spin text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  return <DonationRequestsTable role={role} />;
}
