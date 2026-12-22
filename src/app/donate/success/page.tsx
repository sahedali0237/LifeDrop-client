"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { stripe } from "@/lib/api/client";

interface DonationStatus {
  status: string;
  amountMinor: number;
  currency: string;
  name: string;
  email: string;
  createdAt: string;
  paidAt?: string;
}

function formatAmount(amountMinor: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase() === "USD" ? "USD" : currency,
    }).format(amountMinor / 100);
  } catch {
    return `${amountMinor / 100} ${currency}`;
  }
}

function statusLabel(status: string): string {
  switch (status.toLowerCase()) {
    case "paid": return "Paid";
    case "pending": return "Pending";
    case "failed": return "Failed";
    case "refunded": return "Refunded";
    default: return status;
  }
}

function statusClass(status: string): string {
  const base =
    "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium";
  switch (status.toLowerCase()) {
    case "paid": return `${base} bg-green-100/30 text-green-600`;
    case "pending": return `${base} bg-yellow-100/30 text-yellow-600`;
    case "failed": return `${base} bg-red-100/30 text-red-600`;
    case "refunded": return `${base} bg-purple-100/30 text-purple-600`;
    default: return `${base} bg-muted text-muted-foreground`;
  }
}

function DonateSuccessFallback() {
  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-md text-center">
        <Loader2 className="mx-auto size-8 animate-spin text-pink-500" aria-hidden="true" />
        <p className="mt-4 text-sm text-muted-foreground">
          Verifying your donation…
        </p>
      </div>
    </div>
  );
}

function DonateSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id");

  const [donation, setDonation] = useState<DonationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDonation() {
      if (!sessionId) {
        setError("No donation session was provided.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await stripe.donation(sessionId);
        const body = response.data;
        if (!cancelled && (!body?.success || !body.data)) {
          throw new Error(body?.message || "Donation not found");
        }
        if (!cancelled) {
          setDonation(body.data as DonationStatus);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "Failed to load donation status.";
        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDonation();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (loading) {
    return <DonateSuccessFallback />;
  }

  if (error || !donation) {
    return (
      <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:py-12">
        <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm text-center">
          <AlertCircle className="mx-auto size-8 text-red-500" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-foreground">
            Unable to verify donation
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {error || "No donation record was found for this session."}
          </p>
          <div className="mt-6 flex gap-3 justify-center">
            <Button onClick={() => router.push("/donate")}>Try again</Button>
            <Button variant="outline" onClick={() => router.push("/")}>
              Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isPaid = donation.status.toLowerCase() === "paid";

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-md">
        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm text-center">
          {isPaid ? (
            <>
              <CheckCircle className="mx-auto size-10 text-green-500" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold text-foreground">
                Thank you for your donation!
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your donation has been received and is confirmed.
              </p>
            </>
          ) : (
            <>
              <AlertCircle className="mx-auto size-10 text-yellow-500" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold text-foreground">
                Donation received ({statusLabel(donation.status)})
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your donation status is{" "}
                <span className="font-medium">{statusLabel(donation.status)}</span>.
                {donation.status.toLowerCase() === "pending" && (
                  <>
                    <br />
                    It may take a moment to confirm after payment completes.
                  </>
                )}
              </p>
            </>
          )}

          <div className="mt-8 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-medium text-foreground">
                {formatAmount(donation.amountMinor, donation.currency)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Status</span>
              <span className={statusClass(donation.status)}>
                {statusLabel(donation.status)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Date</span>
              <span className="text-muted-foreground">
                {new Date(donation.createdAt).toLocaleDateString()}
              </span>
            </div>
            {donation.paidAt && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Completed</span>
                <span className="text-muted-foreground">
                  {new Date(donation.paidAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className="mt-8 flex gap-3 justify-center">
            <Button onClick={() => router.push("/")}>Back to Home</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DonateSuccessPage() {
  return (
    <Suspense fallback={<DonateSuccessFallback />}>
      <DonateSuccessContent />
    </Suspense>
  );
}
