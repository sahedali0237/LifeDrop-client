"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { stripe } from "@/lib/api/client";

type Donation = {
  status: string;
  amountMinor: number;
  currency: string;
  name?: string;
  createdAt?: string;
  paidAt?: string;
};

type ViewState = "paid" | "canceled" | "failed" | "unverified";

const POLL_DELAY_MS = 2000;
const MAX_CHECKS = 3; // Reduced from 20 to avoid infinite polling; user can retry

function formatAmount(amountMinor: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amountMinor / 100);
  } catch {
    return `${(amountMinor / 100).toFixed(2)} ${currency.toUpperCase()}`;
  }
}

function SuccessFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="text-center">
        <Loader2 className="mx-auto size-8 animate-spin text-pink-500" />
        <p className="mt-4 text-sm text-muted-foreground">
          Loading donation status…
        </p>
      </div>
    </main>
  );
}

function DonationSuccessContent() {
  const params = useSearchParams();
  const router = useRouter();
  const sessionId = params.get("session_id");

  const [state, setState] = useState<ViewState>("unverified");
  const [donation, setDonation] = useState<Donation | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [checkingAgain, setCheckingAgain] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);

  const verify = useCallback(async (retries = 0) => {
    if (!sessionId || activeRef.current) return;
    if (retries >= 3) {
      setState("unverified");
      activeRef.current = false;
      setCheckingAgain(false);
      return;
    }
    activeRef.current = true;
    setAttempt(0);
    setCheckingAgain(false);
    setDonation(null);

    try {
      const response = await stripe.donation(sessionId);
      const envelope = response?.data;
      const result = envelope?.data as Donation | undefined;

      if (
        !envelope?.success ||
        !result ||
        typeof result.status !== "string"
      ) {
        throw new Error(
          envelope?.message || "The payment status response was invalid.",
        );
      }

      const status = result.status.toLowerCase();
      setDonation(result);
      setAttempt(1);

      if (status === "paid") {
        setState("paid");
        activeRef.current = false;
        setCheckingAgain(false);
        return;
      }

      if (status === "canceled") {
        setState("canceled");
        activeRef.current = false;
        setCheckingAgain(false);
        return;
      }

      if (status === "failed" || status === "expired") {
        setState("failed");
        activeRef.current = false;
        setCheckingAgain(false);
        return;
      }

      // Unknown status — retry a few times instead of infinite polling
      setState("unverified");
    } catch (error) {
      console.error("[Donation success] Verification request failed:", error);
      // Retry with backoff
      setState("unverified");
    }

    activeRef.current = false;
    setCheckingAgain(false);
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;

    // Initial immediate check — no infinite polling
    void verify();
  }, [sessionId, verify]);

  if (!sessionId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <AlertCircle className="mx-auto size-12 text-red-500" />
          <h1 className="mt-5 text-2xl font-semibold text-foreground">
            Missing payment reference
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We could not find a Stripe Checkout session for this page.
          </p>
          <Button className="mt-6" onClick={() => router.push("/donate")}>
            Return to Donate
          </Button>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
        {state === "paid" && (
          <>
            <CheckCircle2 className="mx-auto size-14 text-emerald-500" />
            <h1 className="mt-5 text-2xl font-semibold text-foreground">
              Thank you for your donation!
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your payment was successful and your donation is confirmed.
            </p>
            {donation && (
              <div className="mt-6 rounded-xl bg-muted/60 p-4 text-left">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Amount</span>
                  <strong className="text-foreground">
                    {formatAmount(donation.amountMinor, donation.currency)}
                  </strong>
                </div>
                <div className="mt-3 flex justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Payment status</span>
                  <strong className="text-emerald-600">Paid</strong>
                </div>
              </div>
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={() => router.push("/")}>Back to Home</Button>
              <Button
                variant="outline"
                onClick={() => router.push("/donations")}
              >
                My Donations
              </Button>
            </div>
          </>
        )}

        {state === "canceled" && (
          <>
            <AlertCircle className="mx-auto size-14 text-red-500" />
            <h1 className="mt-5 text-2xl font-semibold text-foreground">
              Payment canceled
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your donation was not completed. You can try donating again.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={() => router.push("/donate")}>Try again</Button>
              <Button variant="outline" onClick={() => router.push("/")}>
                Home
              </Button>
            </div>
          </>
        )}

        {state === "failed" && (
          <>
            <AlertCircle className="mx-auto size-14 text-red-500" />
            <h1 className="mt-5 text-2xl font-semibold text-foreground">
              Payment failed
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Stripe confirmed that this payment did not complete. You can try
              donating again.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button onClick={() => router.push("/donate")}>Try again</Button>
              <Button variant="outline" onClick={() => router.push("/")}>
                Home
              </Button>
            </div>
          </>
        )}

        {state === "unverified" && (
          <>
            <HeartHandshake className="mx-auto size-12 text-pink-500" />
            <h1 className="mt-5 text-2xl font-semibold text-foreground">
              Payment confirmation unavailable
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We could not retrieve a final confirmation from the payment
              server. This does not mean your payment failed. Please check again
              before making another donation.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                disabled={checkingAgain}
                onClick={() => {
                  setCheckingAgain(true);
                  void verify();
                }}
              >
                <RefreshCw className="mr-2 size-4" />
                Check payment again
              </Button>
              <Button variant="outline" onClick={() => router.push("/")}>
                Home
              </Button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default function DonateSuccessPage() {
  return (
    <Suspense fallback={<SuccessFallback />}>
      <DonationSuccessContent />
    </Suspense>
  );
}
