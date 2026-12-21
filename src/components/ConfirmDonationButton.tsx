"use client";

import { useState } from "react";
import { api } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

interface ConfirmDonationButtonProps {
  requestId: string;
}

function ConfirmDonationButton({ requestId }: ConfirmDonationButtonProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const handleConfirm = async () => {
    // Ask for confirmation before proceeding
    if (!window.confirm("Are you sure you want to confirm this donation request?")) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.patch<
        { success: boolean; data?: any; message?: string }
      >(`/requests/${requestId}/confirm`);

      if (!res.data?.success) {
        throw new Error(res.data?.message || "Failed to confirm request.");
      }

      toast.success(
        "Request confirmed successfully! Status changed to in progress.",
      );
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("Failed to confirm request.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Button
      onClick={handleConfirm}
      disabled={isSubmitting || !!sessionPending}
      className="bg-pink-600 text-white hover:bg-pink-700 w-full"
    >
      {isSubmitting ? "Confirming..." : "Confirm"}
    </Button>
  );
}

export { ConfirmDonationButton };
