"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AlertCircle, ArrowRight, RefreshCcw } from "lucide-react";

export default function DonateCancelPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm text-center">
        <AlertCircle className="mx-auto size-10 text-yellow-500" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-bold text-foreground">
          Donation canceled
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          No payment was made. Your donation was not processed and you will not
          be charged.
        </p>

        <div className="mt-8 flex gap-3 justify-center">
          <Button
            onClick={() => router.push("/donate")}
            className="flex items-center gap-2"
          >
            <RefreshCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Button variant="outline" onClick={() => router.push("/")}>
            <ArrowRight className="size-4" aria-hidden="true" />
            Back to Home
          </Button>
        </div>
      </div>
    </main>
  );
}
