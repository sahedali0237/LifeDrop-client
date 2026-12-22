"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, CreditCard, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { stripe } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/** Donation amounts in minor currency units (cents for USD). */
const PRESETS = [
  { label: "$10", amountMinor: 1_000 },
  { label: "$25", amountMinor: 2_500 },
  { label: "$50", amountMinor: 5_000 },
  { label: "$100", amountMinor: 10_000 },
];

const CURRENCY = "usd";
const MIN_DOLLARS = 0.5;
const MAX_DOLLARS = 10_000;

interface SessionUser {
  name?: string | null;
  email?: string | null;
}

export default function DonatePage() {
  const { data: session } = authClient.useSession();
  const user = (session?.user as SessionUser | undefined) ?? {};

  const [amountMinor, setAmountMinor] = useState(PRESETS[0].amountMinor);
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0].label);
  const [customDollars, setCustomDollars] = useState("");
  const [name, setName] = useState(user.name ?? "");
  const [email, setEmail] = useState(user.email ?? "");
  const [message, setMessage] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitRef = useRef(false);

  // Prefill logged-in users once the session resolves.
  useEffect(() => {
    async function prefetch() {
      if (user.name && !name) setName(user.name);
      if (user.email && !email) setEmail(user.email);
    }
    prefetch();
  }, [user?.name, user?.email, name, email]);

  const amountValid =
    Number.isInteger(amountMinor) &&
    amountMinor >= Math.round(MIN_DOLLARS * 100) &&
    amountMinor <= Math.round(MAX_DOLLARS * 100);

  const selectPreset = (label: string, amountMinorValue: number) => {
    setSelectedPreset(label);
    setAmountMinor(amountMinorValue);
    setCustomDollars("");
  };

  const handleCustomChange = (value: string) => {
    setCustomDollars(value);
    const parsed = parseFloat(value.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(parsed)) {
      const minor = Math.round(parsed * 100);
      setAmountMinor(minor);
      setSelectedPreset("Custom");
    } else {
      setAmountMinor(0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (submitRef.current) return;

    if (!amountValid || amountMinor < Math.round(MIN_DOLLARS * 100)) {
      toast.error(
        `Enter an amount between $${MIN_DOLLARS.toFixed(2)} and $${MAX_DOLLARS.toLocaleString()}`,
      );
      return;
    }

    submitRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await stripe.checkout({
        amountMinor,
        currency: CURRENCY,
        name: name.trim() || "Anonymous donor",
        email: email.trim(),
        message: message.trim(),
      });

      const body = response.data;
      if (!body?.success || !body.data?.url) {
        throw new Error(body?.message || "Failed to start donation");
      }

      // Redirect the donor to the Stripe Checkout hosted page.
      window.location.href = body.data.url;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to start donation.";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
      submitRef.current = false;
    }
  };

  const formatCurrency = (minor: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(minor / 100);

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-pink-500 transition hover:text-pink-400"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
          Back to Home
        </Link>

        <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <div className="mb-6 flex items-start gap-3">
            <Heart className="size-6 shrink-0 text-pink-500 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                Make a donation
              </h1>
              <p className="text-muted-foreground sm:text-sm">
                Blood requests stay free. Your optional one-time money
                donation helps keep LifeDrop running.
              </p>
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-500"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Amount */}
            <div>
              <label
                htmlFor="amount"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Donation amount (USD)
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {PRESETS.map((p) => {
                  const active = selectedPreset === p.label;
                  return (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => selectPreset(p.label, p.amountMinor)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "border-pink-500 bg-pink-50 text-pink-600"
                          : "border-border bg-background text-foreground hover:bg-muted",
                      )}
                    >
                      {p.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPreset("Custom");
                    setAmountMinor(0);
                  }}
                  aria-pressed={selectedPreset === "Custom"}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                    selectedPreset === "Custom"
                      ? "border-pink-500 bg-pink-50 text-pink-600"
                      : "border-border bg-background text-foreground hover:bg-muted",
                  )}
                >
                  Custom
                </button>
              </div>

              <input
                id="amount"
                type="text"
                value={selectedPreset === "Custom" ? customDollars : formatCurrency(amountMinor)}
                onChange={(e) => handleCustomChange(e.target.value)}
                placeholder="$0.00"
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-pink-500/50",
                  customDollars && !amountValid && "border-red-500/60",
                )}
                inputMode="decimal"
              />
              {customDollars && !amountValid && (
                <p className="mt-1 text-xs text-red-500">
                  Enter an amount between $0.50 and $10,000.
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                One-time donation. Minimum ${MIN_DOLLARS.toFixed(2)}, maximum{" "}
                ${MAX_DOLLARS.toLocaleString()}.
              </p>
            </div>

            {/* Who is donating */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                Name (optional)
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Anonymous donor"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-pink-500/50"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-foreground"
                >
                  Email (optional, for receipt)
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-pink-500/50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Message (optional)
              </label>
              <textarea
                id="message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={300}
                placeholder="A short note with your donation"
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-pink-500/50 resize-none"
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || !amountValid}
              className="w-full rounded-lg bg-pink-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-pink-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" aria-hidden="true" />
                  Processing…
                </>
              ) : (
                <>
                  <CreditCard className="size-4 mr-2" aria-hidden="true" />
                  Donate {formatCurrency(amountMinor)}
                </>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Powered by Stripe (test mode). No card details are stored on
              LifeDrop servers.
            </p>
          </form>
        </div>
      </div>
    </main>
  );
}
