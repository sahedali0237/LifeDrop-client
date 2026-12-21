"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Heart, Users, Clock, LayoutDashboard } from "lucide-react";
import Link from "next/link";

interface FundingTransaction {
  _id?: string;
  userId?: string;
  userName?: string;
  amount: number;
  currency: string;
  paymentProvider: string;
  transactionId?: string;
  paymentStatus: "pending" | "completed" | "failed" | "refunded";
  createdAt?: string | Date; // JSON gives a string, not a Date
}

interface FundingStats {
  total: number;
  totalContributors: number;
  currency: string;
  transactions: number;
}

interface FundingPageProps {
  // Optional fallback; the session is the source of truth
  user?: {
    name?: string;
    email?: string;
    role?: string;
  };
}

const MIN_AMOUNT = 100;
const MAX_AMOUNT = 100000;

// Safe JSON reader: never throws, so error handling can always read a message
async function readJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function useFundingData(fallbackUser?: FundingPageProps["user"]) {
  // better-auth React client exposes useSession(), not useStore()
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const sessionUser = session?.user ?? null;
  const userId = sessionUser?.id;
  const userName = sessionUser?.name ?? fallbackUser?.name ?? "";
  const userEmail = sessionUser?.email ?? fallbackUser?.email ?? "";

  const [stats, setStats] = useState<FundingStats | null>(null);
  const [transactions, setTransactions] = useState<FundingTransaction[]>([]);
  const [loaded, setLoaded] = useState(false); // set only after a fetch finishes
  const [isSubmitting, setIsSubmitting] = useState(false); // payment request
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reportError = useCallback((message: string) => {
    setErrorMessage(message);
    toast.error(message);
  }, []);

  // Load stats + transactions together so there is one loading state, no race
  useEffect(() => {
    if (sessionPending || !userId) return;

    const controller = new AbortController();

    async function load() {
      try {
        const [statsRes, txRes] = await Promise.all([
          fetch("/api/funding/stats", {
            credentials: "include",
            signal: controller.signal,
          }),
          fetch("/api/funding/transactions", {
            credentials: "include",
            signal: controller.signal,
          }),
        ]);

        const [statsJson, txJson] = await Promise.all([
          readJson(statsRes),
          readJson(txRes),
        ]);

        if (statsRes.ok && statsJson?.success) {
          setStats(statsJson.data as FundingStats);
        } else {
          reportError(statsJson?.message || "Failed to fetch funding stats");
        }

        if (txRes.ok && txJson?.success) {
          setTransactions(
            (txJson.data?.transactions ?? []) as FundingTransaction[],
          );
        } else {
          reportError(txJson?.message || "Failed to fetch transactions");
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        reportError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        if (!controller.signal.aborted) setLoaded(true);
      }
    }

    load();
    return () => controller.abort();
  }, [userId, sessionPending, reportError]);

  // Clear pending redirect on unmount
  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  const giveFund = async (
    amount: number,
    bloodGroup: string,
    message: string,
  ) => {
    setIsSubmitting(true);
    setErrorMessage("");
    setShowSuccess(false);

    try {
      const res = await fetch("/api/funding/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          amount,
          currency: "BDT",
          bloodGroup,
          message,
          customerName: userName,
          customerEmail: userEmail,
        }),
      });

      const json = await readJson(res);

      if (!res.ok || !json?.success || !json.data?.checkoutUrl) {
        reportError(json?.message || "Failed to initiate payment");
        return;
      }

      // Only follow https gateway URLs
      const checkoutUrl = String(json.data.checkoutUrl);
      if (!checkoutUrl.startsWith("https://")) {
        reportError("Invalid payment gateway URL");
        return;
      }

      setShowSuccess(true);
      toast.success(
        `Payment of ${amount} ${json.data.currency ?? "BDT"} initiated`,
      );
      redirectTimer.current = setTimeout(() => {
        window.location.href = checkoutUrl;
      }, 1500);
    } catch (err: unknown) {
      reportError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    stats,
    transactions,
    // Derived, not stored: loading while the session resolves or the first fetch runs.
    // Signed-out users (no userId) are never "loading", so no endless spinner.
    isLoading: sessionPending || (!!userId && !loaded),
    isSubmitting,
    giveFund,
    showSuccess,
    errorMessage,
  };
}

export function FundingPage({ user }: FundingPageProps) {
  const {
    stats,
    transactions,
    isLoading,
    isSubmitting,
    giveFund,
    showSuccess,
    errorMessage,
  } = useFundingData(user);

  // Form state (the original input was hard-coded to value="" and couldn't be typed in)
  const [amountInput, setAmountInput] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [message, setMessage] = useState("");

  const amount = parseInt(amountInput, 10);
  const amountValid =
    Number.isInteger(amount) && amount >= MIN_AMOUNT && amount <= MAX_AMOUNT;

  const handleGive = () => {
    if (!amountValid) {
      toast.error(
        `Enter an amount between ${MIN_AMOUNT} and ${MAX_AMOUNT} BDT`,
      );
      return;
    }
    giveFund(amount, bloodGroup, message.trim());
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-1 gap-6 mb-8">
            <div className="bg-card rounded-lg border border-border p-6 sm:p-8">
              <Heart className="size-6 text-pink-400 mb-4" aria-hidden="true" />
              <p className="text-muted-foreground/60">
                Loading funding statistics...
              </p>
            </div>
            <div className="bg-card rounded-lg border border-border p-6 sm:p-8">
              <Users className="size-6 text-pink-400 mb-4" aria-hidden="true" />
              <p className="text-muted-foreground/60">
                Loading transaction history...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const fieldClass =
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-white transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50";

  return (
    <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="mb-4 inline-flex items-center gap-2 text-pink-400 hover:text-pink-300 transition-colors"
          >
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-white">Funding</h1>
          <p className="text-muted-foreground/60">
            Support LifeDrop through financial contributions
          </p>
        </div>

        {/* Error banner (the original stored errors but never showed them) */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-600/20 p-4 text-sm text-red-400"
          >
            {errorMessage}
          </div>
        )}

        {/* Funding Stats Summary */}
        {stats && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
            <div className="bg-card rounded-lg border border-border p-4 sm:p-6">
              <Heart className="size-4 text-pink-400 mb-3" aria-hidden="true" />
              <p className="text-lg font-medium text-white">Total Funding</p>
              <p className="text-3xl font-bold text-pink-400">
                {stats.total.toLocaleString()}
              </p>
              <p className="text-muted-foreground/60">{stats.currency}</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-4 sm:p-6">
              <Users className="size-4 text-blue-400 mb-3" aria-hidden="true" />
              <p className="text-lg font-medium text-white">
                Total Contributors
              </p>
              <p className="text-3xl font-bold text-blue-400">
                {stats.totalContributors}
              </p>
              <p className="text-muted-foreground/60">Donors</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-4 sm:p-6">
              <Clock
                className="size-4 text-green-400 mb-3"
                aria-hidden="true"
              />
              <p className="text-lg font-medium text-white">Transactions</p>
              <p className="text-3xl font-bold text-green-400">
                {stats.transactions}
              </p>
              <p className="text-muted-foreground/60">Completed</p>
            </div>
          </div>
        )}

        {/* Give Fund Section */}
        <div className="bg-card rounded-lg border border-border p-6 sm:p-8 mb-8">
          <Heart
            className="size-8 text-pink-500 mb-4 shrink-0"
            aria-hidden="true"
          />
          <h2 className="text-xl font-semibold text-white mb-3">Give Fund</h2>
          <p className="text-muted-foreground/60 mb-4">
            Support LifeDrop&apos;s mission by making a contribution. Your
            donation helps maintain the blood bank and save lives.
          </p>

          <div className="mb-6">
            <label
              htmlFor="amount"
              className="mb-1.5 block text-sm font-medium text-white/80"
            >
              Contribution Amount (BDT)
            </label>
            <input
              id="amount"
              type="number"
              inputMode="numeric"
              min={MIN_AMOUNT}
              max={MAX_AMOUNT}
              step={1}
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className={cn(
                fieldClass,
                amountInput && !amountValid && "border-red-500/60",
              )}
              placeholder={String(MIN_AMOUNT)}
              aria-invalid={!!amountInput && !amountValid}
            />
            {amountInput && !amountValid && (
              <p className="mt-1.5 text-xs text-red-400">
                Enter a whole number between {MIN_AMOUNT.toLocaleString()} and{" "}
                {MAX_AMOUNT.toLocaleString()}.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-6">
            <div>
              <label
                htmlFor="bloodGroup"
                className="mb-1.5 block text-sm font-medium text-white/80"
              >
                Blood Group (Optional)
              </label>
              <select
                id="bloodGroup"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className={fieldClass}
              >
                <option value="">Any blood group</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="message"
                className="mb-1.5 block text-sm font-medium text-white/80"
              >
                Message (Optional)
              </label>
              <textarea
                id="message"
                rows={2}
                maxLength={300}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={cn(fieldClass, "resize-none")}
                placeholder="Add a note with your contribution"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleGive}
            disabled={isSubmitting || !amountValid}
            className="w-full rounded-lg bg-pink-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Processing..." : "Give Now"}
          </button>

          {/* Removed the "tax-deductible" claim: it's a legal statement that needs confirming first */}
          <p className="text-xs text-muted-foreground/60 mt-3">
            Powered by SSLCommerz • Secure payment processing
          </p>
        </div>

        {/* Transaction History */}
        {transactions.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white mb-4">
              Transaction History
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full rounded-lg border border-border">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-3 text-left text-sm font-medium text-white">
                      Contributor
                    </th>
                    <th className="p-3 text-left text-sm font-medium text-white">
                      Amount
                    </th>
                    <th className="p-3 text-left text-sm font-medium text-white">
                      Date
                    </th>
                    <th className="p-3 text-left text-sm font-medium text-white">
                      Status
                    </th>
                    <th className="p-3 text-left text-sm font-medium text-white">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, index) => (
                    <tr
                      key={tx._id ?? tx.transactionId ?? index}
                      className="border-b border-border"
                    >
                      <td className="p-3">
                        {tx.userName ? (
                          <span className="text-sm text-white">
                            {tx.userName}
                          </span>
                        ) : (
                          <span className="text-sm text-muted-foreground/60">
                            Anonymous
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <p className="text-lg font-medium text-white">
                          {tx.amount.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground/60">
                          {tx.currency}
                        </p>
                      </td>
                      <td className="p-3">
                        <p className="text-sm text-muted-foreground/60">
                          {tx.createdAt
                            ? new Date(tx.createdAt).toLocaleDateString()
                            : "Unknown"}
                        </p>
                      </td>
                      <td className="p-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                            tx.paymentStatus === "completed"
                              ? "bg-green-100/30 text-green-400"
                              : tx.paymentStatus === "pending"
                                ? "bg-pink-100/30 text-pink-400"
                                : "bg-red-100/30 text-red-400",
                          )}
                        >
                          {tx.paymentStatus}
                        </span>
                      </td>
                      <td className="p-3">
                        {/* Receipts only make sense for completed payments */}
                        {tx.paymentStatus === "completed" && (
                          <button
                            type="button"
                            className="text-xs text-pink-400 hover:text-pink-300 transition-colors"
                            aria-label="View receipt"
                            // TODO: wire to a receipt endpoint
                          >
                            Receipt
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-muted/30 rounded-lg p-6 sm:p-8 text-center">
            <Heart
              className="size-8 text-pink-500 mb-4 mx-auto"
              aria-hidden="true"
            />
            <p className="text-muted-foreground/60">
              No funding transactions found. Be the first to contribute!
            </p>
          </div>
        )}

        {/* Success message after giving */}
        {showSuccess && (
          <div
            role="status"
            className="mt-6 bg-green-600/20 rounded-lg p-6 sm:p-8 border border-green-500/30"
          >
            <Heart className="size-6 text-green-400 mb-3" aria-hidden="true" />
            <p className="text-green-400 text-sm">
              Thank you for your contribution!
            </p>
            <p className="text-green-400/70 text-sm">
              Redirecting you to the secure payment page...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FundingPage;
