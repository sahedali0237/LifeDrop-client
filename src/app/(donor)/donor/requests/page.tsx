import { Suspense } from "react";
import DonorRequestsClient from "./donor-requests-client";
import DonorRequestsSkeleton from "./donor-requests-skeleton";

export default function DonorRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen p-6 text-center text-muted-foreground">
          <DonorRequestsSkeleton />
        </div>
      }
    >
      <DonorRequestsClient />
    </Suspense>
  );
}
