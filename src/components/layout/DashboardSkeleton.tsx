"use client";

import { cn } from "@/lib/utils";

export function DashboardSkeleton() {
  return (
    <div className="space-y-2">
      {/* Section heading skeleton */}
      <div className="col-span-1 col-sm-2 h-6 rounded-md bg-muted w-full" />

      {/* Stats card skeleton */}
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-md bg-muted flex-shrink-0" />
        <div className="flex-1">
          <div className="h-4 rounded-md bg-muted w-full" />
          <div className="mt-1 h-2 rounded-md bg-muted w-1/2" />
        </div>
      </div>

      {/* Request row skeleton */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="col-span-3 sm:col-span-2 h-6 rounded-md bg-muted w-full" />
        <div className="col-span-1 sm:col-span-1 h-4 rounded-md bg-muted w-full" />
        <div className="col-span-2 sm:col-span-1 h-3 rounded-md bg-muted w-full" />
        <div className="col-span-1 sm:col-span-1 h-3 rounded-md bg-muted w-full" />
      </div>

      {/* Profile completion alert skeleton */}
      <div className="flex items-start gap-3">
        <div className="w-6 h-6 rounded-full bg-muted flex-shrink-0" />
        <div>
          <div className="h-2 rounded-md bg-muted w-1/2" />
          <div className="mt-1 h-2 rounded-md bg-muted w-2/3" />
        </div>
      </div>

      {/* Divider */}
      <hr className="my-2 border-muted" />
    </div>
  );
}