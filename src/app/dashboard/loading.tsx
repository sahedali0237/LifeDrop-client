import { Suspense } from "react";
import { Eye } from "lucide-react";

export default function DashboardLoading() {
  return (
    <Suspense fallback>
      <div className="min-h-screen bg-background p-4 sm:p-6">
        {/* Welcome header skeleton */}
        <div className="mb-6 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
            <div>
              <p className="font-medium text-sm animate-pulse">Loading donor name...</p>
              <p className="text-sm text-muted-foreground animate-pulse">Welcome to LifeDrop</p>
            </div>
          </div>
        </div>

        {/* Recent Donation Requests section skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Section heading skeleton */}
          <div className="col-span-1 col-sm-2 animate-pulse">
            <div className="h-6 rounded-md bg-muted w-full animate-pulse" />
            <div className="mt-2 h-6 rounded-md bg-muted w-1/2 animate-pulse" />
          </div>

          {/* Action button skeleton */}
          <div className="col-span-1 col-sm-1 animate-pulse">
            <button className="flex h-10 w-full items-center justify-center rounded-full bg-pink-100 px-3 text-sm font-medium text-pink-600 hover:bg-pink-200 transition-colors animate-pulse">
              <Eye className="mr-2 size-4" /> View My All Requests
            </button>
          </div>

          {/* Request row 1 skeleton */}
          <div className="col-span-3 sm:col-span-2 animate-pulse">
            <div className="h-6 rounded-md bg-muted w-full animate-pulse" />
            <div className="mt-2 h-6 rounded-md bg-muted w-3/4 animate-pulse" />
            <div className="mt-2 h-5 rounded-md bg-muted w-1/3 animate-pulse" />
            <div className="mt-2 h-5 rounded-md bg-muted w-1/4 animate-pulse" />
          </div>

          {/* Request row 2 skeleton */}
          <div className="col-span-3 sm:col-span-2 animate-pulse">
            <div className="h-6 rounded-md bg-muted w-full animate-pulse" />
            <div className="mt-2 h-6 rounded-md bg-muted w-3/4 animate-pulse" />
            <div className="mt-2 h-5 rounded-md bg-muted w-1/3 animate-pulse" />
            <div className="mt-2 h-5 rounded-md bg-muted w-1/4 animate-pulse" />
          </div>

          {/* Request row 3 skeleton */}
          <div className="col-span-3 sm:col-span-2 animate-pulse">
            <div className="h-6 rounded-md bg-muted w-full animate-pulse" />
            <div className="mt-2 h-6 rounded-md bg-muted w-3/4 animate-pulse" />
            <div className="mt-2 h-5 rounded-md bg-muted w-1/3 animate-pulse" />
            <div className="mt-2 h-5 rounded-md bg-muted w-1/4 animate-pulse" />
          </div>
        </div>
      </div>
    </Suspense>
  );
}