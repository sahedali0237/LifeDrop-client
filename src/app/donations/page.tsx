"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { stripe } from "@/lib/api/client";

interface DonationRow {
  id: string;
  amountMinor: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string;
  stripePaymentIntentId?: string;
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

export default function MyDonationsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useStore(
    authClient.$store.atoms.session,
  );
  const user = session?.user ?? null;

  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionPending) return;
    if (!user) {
      router.push("/login");
      router.refresh();
      return;
    }

    let cancelled = false;

    async function loadDonations() {
      setLoading(true);
      setError(null);
      try {
        const response = await stripe.myDonations();
        const body = response.data;
        if (!cancelled && body?.success) {
          setDonations(body.data?.donations ?? []);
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

    loadDonations();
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
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-pink-500 transition hover:text-pink-400"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-bold text-foreground">
              My Donations
            </h1>
            <p className="text-sm text-muted-foreground">
              Your one-time money donation history (blood requests stay free).
            </p>
          </div>
          <Link
            href="/donate"
            className="rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-pink-500"
          >
            Donate again
          </Link>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="h-64 flex items-center justify-center">
            <Loader2 className="size-8 animate-spin text-pink-500" aria-hidden="true" />
          </div>
        ) : donations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <Heart className="size-8 mx-auto mb-3 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">No donations yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Make your first one-time donation to support LifeDrop.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card shadow-sm">
            <table className="w-full text-sm divide-y divide-border">
              <thead>
                <tr className="bg-muted/40 text-left text-xs text-muted-foreground">
                  <th className="p-4">Amount</th>
                  <th className="p-4">Currency</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Reference</th>
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => (
                  <tr key={d.id} className="border-b border-border">
                    <td className="p-4 font-medium text-foreground">
                      {formatAmount(d.amountMinor, d.currency)}
                    </td>
                    <td className="p-4 text-muted-foreground">
                      {d.currency.toUpperCase()}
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
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
