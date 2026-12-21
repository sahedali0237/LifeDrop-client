"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useParams } from "next/navigation";
import { api } from "@/lib/api/client";
import { toast } from "sonner";

interface BookRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requestId: string;
  requesterId: string;
}

function BookRequestDialog({ open, onOpenChange, requestId, requesterId }: BookRequestDialogProps) {
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

  const handleBook = async () => {
    setPhoneError(null);
    if (!phoneRegex.test(phone)) {
      setPhoneError("Invalid phone number. Expected format: 01XXXXXXXXX");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.patch<{ success: boolean; data?: any; message?: string }>(
        `/requests/${requestId}/book`,
        { phone }
      );

      if (!res.data?.success) {
        throw new Error(res.data?.message || `Failed to book request.`);
      }

      toast.success("Request booked successfully! Status changed to in progress.");
      onOpenChange(false);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to book request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <div>
        <Button variant="outline" onClick={() => {}} className="w-full justify-start hidden">
          Book this request
        </Button>
        <Button variant="outline" className="w-full justify-start">
          <svg
            className="mr-2 size-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Book this request
        </Button>
      </div>
      <DialogContent className="p-6">
        <DialogHeader>
          <DialogTitle>Book Donation Request</DialogTitle>
        </DialogHeader>

        <DialogDescription>
          Are you sure you want to book this request? This confirms you can donate blood for this recipient.
        </DialogDescription>

        <div className="mt-4">
          <label htmlFor="phone" className="block text-sm font-medium mb-1">
            Phone number
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => {
              const val = e.target.value.replace(/[^\d]/g, '');
              setPhone(val);
              setPhoneError(null);
              if (val && !phoneRegex.test(val)) {
                setPhoneError("Invalid phone number. Expected format: 01XXXXXXXXX");
              }
            }}
            placeholder="01XXXXXXXXX"
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-pink-500/50 disabled={isSubmitting}"
            pattern="^(?:\+?88)?01[3-9]\d{8}$"
            inputMode="tel"
          />
          {phoneError && (
            <p className="mt-2 text-sm text-red-600">
              {phoneError}
            </p>
          )}
        </div>
      </DialogContent>
      <DialogFooter>
        <DialogClose>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
        </DialogClose>
        <Button
          onClick={handleBook}
          disabled={isSubmitting}
          className="bg-pink-600 text-white hover:bg-pink-700 w-full"
        >
          {isSubmitting ? "Booking..." : "Confirm"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

export { BookRequestDialog };