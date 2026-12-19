"use client";

import { useState, useEffect } from "react";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Heart, Users, Calendar, Banknote, LogOut, } from "lucide-react";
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
  createdAt?: Date;
}

interface FundingStats {
  total: number;
  totalContributors: number;
  currency: string;
  transactions: number;
}

interface FundingPageProps {
  user: {
    name?: string;
    email?: string;
    role: string;
  };
}

function useFundingData() {
  const [{ data: session }, isLoading] = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;

  const [stats, setStats] = useState<FundingStats | null>(null);
  const [transactions, setTransactions] = useState<FundingTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Fetch funding stats
  useEffect(() => {
    async function loadStats() {
      if (!user?.id) return;

      try {
        const res = await fetch("/api/funding/stats", {
          credentials: "include",
        });

        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setStats(json.data as FundingStats);
          }
        } else {
          const error = json?.message || "Failed to fetch funding stats";
          setShowError(true);
          setErrorMessage(error);
          toast.error(error);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setShowError(true);
        setErrorMessage(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadStats();
  }, [user?.id]);

  // Fetch funding transactions
  useEffect(() => {
    async function loadTransactions() {
      if (!user?.id) return;

      try {
        const res = await fetch("/api/funding/transactions", {
          credentials: "include",
        });

        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setTransactions(json.data.transactions as FundingTransaction[]);
          }
        } else {
          const error = json?.message || "Failed to fetch transactions";
          setShowError(true);
          setErrorMessage(error);
          toast.error(error);
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setShowError(true);
        setErrorMessage(message);
        toast.error(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadTransactions();
  }, [user?.id]);

  // Give Fund - simulated SSLCommerz integration
  const giveFund = async (amount: number, bloodGroup: string) => {
    setIsLoading(true);

    try {
      // Simulate SSLCommerz checkout session creation
      const res = await fetch("/api/funding/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          amount,
          currency: "BDT",
          bloodGroup,
          customerName: user?.name || "",
          customerEmail: user?.email || "",
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data?.checkoutUrl) {
          // In a real app, redirect to SSLCommerz payment gateway
          setShowSuccess(true);
          toast.success(`Payment of ${amount} ${json.data.currency} initiated`);
          // For now, just show the checkout URL info
          setTimeout(() => {
            window.location.href = json.data.checkoutUrl;
          }, 1500);
        } else {
          const error = json?.message || "Failed to initiate payment";
          setShowError(true);
          setErrorMessage(error);
          toast.error(error);
        }
      } else {
        const error = await res.text().then((t) => t || "Failed to initiate payment");
        setShowError(true);
        setErrorMessage(error);
        toast.error(error);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setShowError(true);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    stats,
    transactions,
    isLoading,
    giveFund,
    showSuccess,
    showError,
    errorMessage,
  };
}

export function FundingPage({ user }: FundingPageProps) {
  const {
    stats,
    transactions,
    isLoading,
    giveFund,
    showSuccess,
    showError,
    errorMessage,
  } = useFundingData();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-1 gap-6 mb-8">
            <div className="bg-card rounded-lg border border-border p-6 sm:p-8">
              <Heart className="size-6 text-pink-400 mb-4" aria-hidden="true" />
              <p className="text-muted-foreground/60">Loading funding statistics...</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-6 sm:p-8">
              <Users className="size-6 text-pink-400 mb-4" aria-hidden="true" />
              <p className="text-muted-foreground/60">Loading transaction history...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">

        {/* Page Header */}
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-pink-400 hover:text-pink-300 transition-colors">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl font-semibold text-white">
            Funding
          </h1>
          <p className="text-muted-foreground/60">
            Support LifeDrop through financial contributions
          </p>
        </div>

        {/* Funding Stats Summary */}
        {stats && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-8">
            <div className="bg-card rounded-lg border border-border p-4 sm:p-6">
              <Heart className="size-4 text-pink-400 mb-3" aria-hidden="true" />
              <p className="text-lg font-medium text-white">Total Funding</p>
              <p className="text-3xl font-bold text-pink-400">{stats.total.toLocaleString()}</p>
              <p className="text-muted-foreground/60">{stats.currency}</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-4 sm:p-6">
              <Users className="size-4 text-blue-400 mb-3" aria-hidden="true" />
              <p className="text-lg font-medium text-white">Total Contributors</p>
              <p className="text-3xl font-bold text-blue-400">{stats.totalContributors}</p>
              <p className="text-muted-foreground/60">Donors</p>
            </div>
            <div className="bg-card rounded-lg border border-border p-4 sm:p-6">
              <Clock className="size-4 text-green-400 mb-3" aria-hidden="true" />
              <p className="text-lg font-medium text-white">Transactions</p>
              <p className="text-3xl font-bold text-green-400">{stats.transactions}</p>
              <p className="text-muted-foreground/60">Completed</p>
            </div>
          </div>
        )}

        {/* Give Fund Section - Primary CTA */}
        <div className="bg-card rounded-lg border border-border p-6 sm:p-8 mb-8">
          <Heart className="size-8 text-pink-500 mb-4 flex-shrink-0" aria-hidden="true" />
          <h2 className="text-xl font-semibold text-white mb-3">Give Fund</h2>
          <p className="text-muted-foreground/60 mb-4">
            Support LifeDrop's mission by making a contribution. Your donation helps maintain
            the blood bank and save lives.
          </p>

          {/* SSLCommerz-style payment form */}
          <div className="grid grid-cols-1 gap-3 mb-6">
            <label className="block text-sm font-medium text-white/80">
              Contribution Amount (BDT)
            </label>
            <input
              type="number"
              min="100"
              max="100000"
              value=""
              onChange={(e) => {
                const amount = parseInt(e.target.value) || 0;
                // Enable/disable give button based on amount
              }}
              className={cn(
                "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-white transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                "placeholder-100",
              )}
              placeholder="100"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div>
              <label className="block text-sm font-medium text-white/80">
                Blood Group (Optional)
              </label>
              <select className={cn(
                "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-white transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
              )}>
                <option value="">Any blood group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80">
                Message (Optional)
              </label>
              <textarea
                rows={2}
                className={cn(
                  "w-full rounded-lg border border-border bg-background resize-none px-3 py-2 text-sm text-white transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                )}
                placeholder="Optional message for the recipient"
              ></textarea>
            </div>
          </div>

          <button
            onClick={() => giveFund(1000, "A+")}
            disabled={isLoading}
            className={cn(
              "w-full rounded-lg bg-pink-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50 disabled:opacity-50/50",
              )}
          >
            {isLoading ? "Processing..." : "Give Now"}
          </button>

          {/* Payment method info */}
          <p className="text-xs text-muted-foreground/60 mt-3">
            Powered by SSLCommerz • Secure payment processing • All contributions are tax-deductible
          </p>
        </div>

        {/* Transaction History */}
        {transactions && transactions.length > 0 ? (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white mb-4">Transaction History</h2>
            <div className="overflow-x-auto">
              <table className="w-full rounded-lg border border-border">
                <thead>
                  <tr className="border-b border-border">
                    <th className="p-3 text-left text-sm font-medium text-white">Contributor</th>
                    <th className="p-3 text-left text-sm font-medium text-white">Amount</th>
                    <th className="p-3 text-left text-sm font-medium text-white">Date</th>
                    <th className="p-3 text-left text-sm font-medium text-white">Status</th>
                    <th className="p-3 text-left text-sm font-medium text-white">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, index) => (
                    <tr key={tx._id || index} className="border-b border-border">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          {tx.userName ? (
                            <span className="text-sm text-white">{tx.userName}</span>
                          ) : (
                            <span className="text-sm text-muted-foreground/60">Anonymous</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="text-lg font-medium text-white">{tx.amount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground/60">{tx.currency}</p>
                      </td>
                      <td className="p-3">
                        <p className="text-sm text-muted-foreground/60">
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "Unknown"}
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
                        <div className="flex gap-2">
                          {/* View/Download receipt button */}
                          <button
                            className="text-xs text-pink-400 hover:text-pink-300 transition-colors"
                            aria-label="View receipt"
                          >
                            Receipt
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-muted/30 rounded-lg p-6 sm:p-8 text-center">
            <Heart className="size-8 text-pink-500 mb-4" aria-hidden="true" />
            <p className="text-muted-foreground/60">
              No funding transactions found. Be the first to contribute!
            </p>
          </div>
        )}

        {/* Success message after giving */}
        {showSuccess && (
          <div className="mt-6 bg-green-600/20 rounded-lg p-6 sm:p-8 border border-green-500/30">
            <Heart className="size-6 text-green-400 mb-3" aria-hidden="true" />
            <p className="text-green-400 text-sm">Thank you for your contribution!</p>
            <p className="text-green-400/70 text-sm">Your support helps LifeDrop save more lives.</p>
          </div>
        )}

      </div>
    </div>
  );
}