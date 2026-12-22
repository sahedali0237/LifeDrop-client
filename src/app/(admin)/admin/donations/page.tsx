"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart, Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { stripe } from "@/lib/api/client";

interface DonationRow {
  id: string;
  donor: string;
  email: string;
  amountMinor: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string;
  stripePaymentIntentId?: string;
  userId: string | null;
}

interface AdminDonationsData {
  donations: DonationRow[];
  totals: {
    allTimeMinor: number;
    thisMonthMinor: number;
    currency: string;
  };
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

function formatDate(value?: string): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
}

function statusClass(status: string): string {
  const base =
    "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium";
  switch (status.toLowerCase()) {
    case "paid": return `${base} bg-green-100/30 text-green-600`;
    case "pending": return `${base} bg-yellow-100/30 text-yellow-600`;
    case "failed": return `${base} bg-red-100/30 text-red-600`;
    case "refunded": return `${base} bg-purple-100/30 text-purple-600`;
    default: return `${base} bg-muted text-muted-foreground`;
  }
}

export default function AdminDonationsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useStore(
    authClient.$store.atoms.session,
  );
  const user = session?.user ?? null;

  const [data, setData] = useState<AdminDonationsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionPending) return;
    if (!user) {
      router.push("/login");
      router.refresh();
      return;
    }
    if (user.role !== "admin") {
      toast.error("Access denied: Admins only.");
      router.push("/dashboard");
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await stripe.adminDonations();
        const body = response.data;
        if (!cancelled && !body?.success) {
          throw new Error(body?.message || "Failed to load donations");
        }
        if (!cancelled) {
          setData(body.data as AdminDonationsData);
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "Failed to load donations.";
        setError(message);
        toast.error(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [sessionPending, user, router]);

  if (sessionPending) {
    return (
      <div className="min-h-screen bg-background px-4 py-8">
        <div className="mx-auto max-w-md text-center">
          <Loader2 className="mx-auto size-8 animate-spin text-pink-500" aria-hidden="true" />
          <p className="mt-4 text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-pink-500 transition hover:text-pink-400"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              All Donations
            </h1>
            <p className="text-sm text-muted-foreground">
              Server-enforced admin view. Blood requests stay free.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500"
          >
            {error}
          </div>
        )}

        {!loading && data && (
          <>
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
                <Users className="size-4 text-pink-500 mb-2" aria-hidden="true" />
                <p className="text-xs text-muted-foreground">Total donations</p>
                <p className="text-2xl font-bold text-foreground">
                  {data.donations.length}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
                <Heart className="size-4 text-green-500 mb-2" aria-hidden="true" />
                <p className="text-xs text-muted-foreground">
                  All-time total ({data.totals.currency.toUpperCase()})
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatAmount(data.totals.allTimeMinor, data.totals.currency)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 sm:p-5">
                <Users className="size-4 text-blue-500 mb-2" aria-hidden="true" />
                <p className="text-xs text-muted-foreground">
                  This month ({data.totals.currency.toUpperCase()})
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatAmount(data.totals.thisMonthMinor, data.totals.currency)}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card shadow-sm">
              <table className="w-full text-sm divide-y divide-border">
                <thead>
                  <tr className="bg-muted/40 text-left text-xs text-muted-foreground">
                    <th className="p-4">Donor</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Stripe payment id</th>
                  </tr>
                </thead>
                <tbody>
                  {data.donations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No donations found.
                      </td>
                    </tr>
                  ) : (
                    data.donations.map((d) => (
                      <tr key={d.id} className="border-b border-border">
                        <td className="p-4 font-medium text-foreground">
                          {d.donor}
                          {d.userId ? null : (
                            <span className="ml-2 text-xs text-muted-foreground/60">(guest)</span>
                          )}
                        </td>
                        <td className="p-4 text-muted-foreground">
                          {d.email || "—"}
                        </td>
                        <td className="p-4 font-medium text-foreground">
                          {formatAmount(d.amountMinor, d.currency)}
                        </td>
                        <td className="p-4 text-muted-foreground">
                          {formatDate(d.createdAt)}
                        </td>
                        <td className="p-4">
                          <span className={statusClass(d.status)}>
                            {d.status.charAt(0).toUpperCase() + d.status.slice(1)}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-muted-foreground/60 truncate max-w-xs">
                            {d.stripePaymentIntentId ?? "—"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {loading && !error && (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="size-8 animate-spin text-pink-500" aria-hidden="true" />
          </div>
        )}
      </div>
    </main>
  );
}
