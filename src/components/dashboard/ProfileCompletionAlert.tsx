
"use client";

import Link from "next/link";
import { Check, Circle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { ApiEnvelope, get } from "@/lib/api/client";
import { cn } from "@/lib/utils";

const PROFILE_ROUTE = "/dashboard/profile";

const REQUIRED_FIELDS = [
  { key: "name", label: "Name" },
  { key: "bloodGroup", label: "Blood group" },
  { key: "district", label: "District" },
  { key: "upazila", label: "Upazila" },
] as const;

type ProfileFieldKey = (typeof REQUIRED_FIELDS)[number]["key"];
type ProfileFields = Partial<Record<ProfileFieldKey, unknown>>;

const isFilled = (value: unknown) =>
  typeof value === "string" ? value.trim().length > 0 : Boolean(value);

export const PROFILE_UPDATED_EVENT = "lifelife:profile-updated";

export function dispatchProfileUpdated() {
  window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT));
}

interface ProfileCompletionAlertProps {
  autoDismiss?: boolean;
}

export function ProfileCompletionAlert(
  _props: ProfileCompletionAlertProps = {},
) {
  const { isPending: sessionPending } = authClient.useSession();

  const [profile, setProfile] = useState<ProfileFields | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchKey, setFetchKey] = useState(0);

  const reload = useCallback(() => {
    setFetchKey((key) => key + 1);
  }, []);

  const fetchProfile = useCallback(async (signal: AbortSignal) => {
    try {
      const res = await get<ApiEnvelope<ProfileFields>>("/users/profile");

      if (signal.aborted) return;

      const body = res.data;

      if (body?.success && body.data) {
        setProfile(body.data);
        setError(null);
      } else {
        setProfile(null);
        setError(body?.message ?? "Failed to load profile");
      }
    } catch (err) {
      if (signal.aborted) return;

      setProfile(null);
      setError(
        err instanceof Error ? err.message : "Failed to load profile",
      );
    } finally {
      if (!signal.aborted) {
        setFetching(false);
      }
    }
  }, []);

  // Fetch profile after the session becomes available.
  useEffect(() => {
    if (sessionPending) return;

    const controller = new AbortController();

    queueMicrotask(() => {
      if (controller.signal.aborted) return;

      setFetching(true);
      setError(null);

      void fetchProfile(controller.signal);
    });

    return () => controller.abort();
  }, [sessionPending, fetchKey, fetchProfile]);

  // Listen for successful profile updates.
  useEffect(() => {
    window.addEventListener(PROFILE_UPDATED_EVENT, reload);

    return () => {
      window.removeEventListener(PROFILE_UPDATED_EVENT, reload);
    };
  }, [reload]);

  // Wait for session and initial profile request.
  if (sessionPending || (fetching && profile === null)) {
    return null;
  }

  // Handle API errors.
  if (error && profile === null) {
    return (
      <section
        aria-label="Profile completion unavailable"
        className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10 sm:p-5"
      >
        <p className="text-sm text-amber-900/80 dark:text-amber-200/80">
          We couldn&apos;t load your profile details.

          <button
            type="button"
            onClick={reload}
            className="ml-2 text-xs font-medium text-amber-700 underline underline-offset-2 hover:text-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-amber-300 dark:hover:text-amber-200"
          >
            Try again
          </button>
        </p>
      </section>
    );
  }

  const fields = REQUIRED_FIELDS.map((field) => ({
    ...field,
    done: isFilled(profile?.[field.key]),
  }));

  const completed = fields.filter((field) => field.done).length;
  const percent = Math.round((completed / fields.length) * 100);

  // Hide alert when the profile is complete.
  if (percent === 100) return null;

  const missing = fields
    .filter((field) => !field.done)
    .map((field) => field.label.toLowerCase());

  const missingText = new Intl.ListFormat("en", {
    style: "long",
    type: "conjunction",
  }).format(missing);

  return (
    <section
      aria-labelledby="profile-completion-title"
      className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <h2
            id="profile-completion-title"
            className="text-sm font-semibold text-amber-950 dark:text-amber-100"
          >
            Complete your profile
          </h2>

          <p className="mt-1 text-sm text-amber-900/80 dark:text-amber-200/80">
            Add your {missingText} to unlock all features.
          </p>

          <div className="mt-3 flex items-center gap-3">
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile completion"
              className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-amber-200 dark:bg-amber-500/20"
            >
              <div
                className="h-full rounded-full bg-amber-600 transition-[width] duration-300 dark:bg-amber-400"
                style={{ width: `${percent}%` }}
              />
            </div>

            <span className="text-xs font-medium tabular-nums text-amber-900 dark:text-amber-200">
              {percent}%
            </span>
          </div>

          <ul className="mt-3 flex flex-wrap gap-2">
            {fields.map((field) => (
              <li
                key={field.key}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                  field.done
                    ? "bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300"
                    : "bg-white/70 text-amber-900 dark:bg-white/10 dark:text-amber-200",
                )}
              >
                {field.done ? (
                  <Check className="size-3" aria-hidden="true" />
                ) : (
                  <Circle className="size-3" aria-hidden="true" />
                )}

                {field.label}

                <span className="sr-only">
                  {field.done ? "added" : "missing"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <Link
          href={PROFILE_ROUTE}
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
        >
          Update profile
        </Link>
      </div>
    </section>
  );
}
