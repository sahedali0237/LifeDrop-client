"use client";

import { useEffect, useState } from "react";
import { Users, HeartHandshake, Droplet, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { dashboard } from "@/lib/api/client";

export interface DashboardStatsData {
  totalDonors: number;
  totalFundingBDT: number;
  totalFundingUSD: number;
  totalRequests: number;
}

interface DashboardStatsProps {
  /** Optional pre-fetched data; when omitted, the component fetches /dashboard/stats. */
  data?: DashboardStatsData | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

/** Coerce API values that may be missing/invalid to a finite number (0). */
function toFiniteNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function formatCurrency(amount: unknown, currency: string): string {
  const value = toFiniteNumber(amount);
  const fallback = `${currency || "BDT"} ${value.toFixed(2)}`;
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return fallback;
  }
}

export function DashboardStats({ data, loading, error, onRetry }: DashboardStatsProps) {
  const cards = [
    {
      title: "Total Donors",
      value: data ? data.totalDonors.toLocaleString() : "—",
      icon: Users,
      iconClass: "text-pink-600 dark:text-pink-400",
      iconBg: "bg-pink-100 dark:bg-pink-950",
    },
    {
      title: "Total Successful Funding (BDT)",
      value: data ? formatCurrency(data.totalFundingBDT, "BDT") : "—",
      icon: HeartHandshake,
      iconClass: "text-green-600 dark:text-green-400",
      iconBg: "bg-green-100 dark:bg-green-950",
    },
    {
      title: "Total Successful Funding (USD)",
      value: data ? formatCurrency(data.totalFundingUSD, "USD") : "—",
      icon: HeartHandshake,
      iconClass: "text-green-600 dark:text-green-400",
      iconBg: "bg-green-100 dark:bg-green-950",
    },
    {
      title: "Total Blood Donation Requests",
      value: data ? data.totalRequests.toLocaleString() : "—",
      icon: Droplet,
      iconClass: "text-red-600 dark:text-red-400",
      iconBg: "bg-red-100 dark:bg-red-950",
    },
  ];

  if (error && !loading) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 sm:p-6 dark:border-red-900 dark:bg-red-950">
        <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
          >
            <RefreshCw className="size-3.5" />
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="rounded-xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-muted/40 sm:p-6"
        >
          {loading ? (
            <div className="animate-pulse space-y-3">
          <div className="size-10 rounded-lg bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
              <div className="h-7 w-1/2 rounded bg-muted" />
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <div className={cn("flex size-10 items-center justify-center rounded-lg", card.iconBg)}>
                  <card.icon className={cn("size-5", card.iconClass)} aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 text-sm font-medium text-muted-foreground">
                {card.title}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
                {card.value}
              </p>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/**
 * Self-fetching variant used on the shared admin/volunteer dashboard home.
 */
export function DashboardStatsPanel() {
  const [data, setData] = useState<DashboardStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    dashboard
      .stats()
      .then((res) => {
        if (cancelled) return;
        const body = res.data as {
          success?: boolean;
          data?: DashboardStatsData;
          message?: string;
        };
        if (body?.success && body.data) {
          // Guard: keep BDT and USD independent, never coerce currencies.
          setData({
            totalDonors: toFiniteNumber(body.data.totalDonors),
            totalFundingBDT: toFiniteNumber(body.data.totalFundingBDT),
            totalFundingUSD: toFiniteNumber(body.data.totalFundingUSD),
            totalRequests: toFiniteNumber(body.data.totalRequests),
          });
        } else {
          setError(body?.message || "Failed to load dashboard statistics");
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          "Failed to load dashboard statistics";
        setError(message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  return (
    <DashboardStats
      data={data}
      loading={loading}
      error={error}
      onRetry={handleRetry}
    />
  );
}
