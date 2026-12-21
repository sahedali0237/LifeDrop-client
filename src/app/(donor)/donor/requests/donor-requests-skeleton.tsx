import { cn } from "@/lib/utils";

function Bone({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted", className)}
    />
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      {/* Name + status badge */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="space-y-2">
          <Bone className="h-4 w-32" />
          <Bone className="h-3 w-24" />
        </div>
        <Bone className="h-6 w-16 rounded-full" />
      </div>

      {/* Details */}
      <div className="space-y-3">
        <Bone className="h-3.5 w-28" />
        <Bone className="h-3.5 w-40" />
        <Bone className="h-3.5 w-32" />
        <Bone className="h-3.5 w-20" />
      </div>

      {/* Action buttons */}
      <div className="mt-5 flex gap-2 border-t border-border pt-4">
        <Bone className="h-8 flex-1" />
        <Bone className="h-8 flex-1" />
        <Bone className="h-8 flex-1" />
      </div>
    </div>
  );
}

export default function DonorRequestsSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="min-h-screen p-4 sm:p-6"
    >
      <span className="sr-only">Loading donation requests...</span>

      <div className="mx-auto max-w-5xl">
        {/* Page header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <Bone className="h-7 w-56" />
            <Bone className="h-4 w-64" />
          </div>
          <Bone className="h-10 w-36" />
        </div>

        {/* Filters */}
        <div className="mb-6 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
          <Bone className="h-10" />
          <Bone className="h-10" />
          <Bone className="h-10" />
        </div>

        {/* Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
