"use client";

import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

export type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

export const REQUEST_STATUS_OPTIONS: Array<{ value: RequestStatus; label: string }> = [
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

/** Mirrors backend REQUEST_STATUS_TRANSITIONS (utils/constants.ts). */
export const REQUEST_STATUS_TRANSITIONS: Record<RequestStatus, readonly RequestStatus[]> = {
  pending: ["inprogress", "canceled"],
  inprogress: ["done", "canceled"],
  done: [],
  canceled: [],
};

export function getAllowedStatusOptions(current: RequestStatus): Array<{ value: RequestStatus; label: string }> {
  const allowed = REQUEST_STATUS_TRANSITIONS[current] ?? [];
  return REQUEST_STATUS_OPTIONS.filter(
    (option) => option.value === current || allowed.includes(option.value),
  );
}

export const REQUEST_STATUS_STYLES: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300",
  inprogress: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  done: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  canceled: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
};

export function formatRequestStatus(status: string): string {
  return status === "inprogress" ? "In Progress" : status.charAt(0).toUpperCase() + status.slice(1);
}

interface RequestStatusDropdownProps {
  value: RequestStatus;
  onChange: (status: RequestStatus) => Promise<void> | void;
  disabled?: boolean;
  busy?: boolean;
  className?: string;
}

/**
 * Status selector used by admins and volunteers on the global
 * donation-requests table. Only the status field is ever submitted.
 */
export function RequestStatusDropdown({
  value,
  onChange,
  disabled = false,
  busy = false,
  className,
}: RequestStatusDropdownProps) {
  const allowedOptions = getAllowedStatusOptions(value);
  const isTerminal = (REQUEST_STATUS_TRANSITIONS[value] ?? []).length === 0;
  const isDisabled = disabled || busy || isTerminal;

  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <span
        className={cn(
          "pointer-events-none inline-flex items-center rounded-full pl-2.5 pr-7 py-0.5 text-xs font-medium capitalize",
          REQUEST_STATUS_STYLES[value] || REQUEST_STATUS_STYLES.pending,
        )}
      >
        {busy ? "Updating..." : formatRequestStatus(value)}
      </span>
      <ChevronDown
        className="pointer-events-none absolute right-2 size-3.5 opacity-70"
        aria-hidden="true"
      />
      <select
        aria-label="Update request status"
        value={value}
        disabled={isDisabled}
        onChange={(e) => void onChange(e.target.value as RequestStatus)}
        className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-not-allowed"
      >
        {allowedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
