"use client";

import { cn } from "@/lib/utils";
import { Info, CheckCircle, XCircle } from "lucide-react";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

interface ProfileCompletionAlertProps {
  autoDismiss?: boolean;
}

export function ProfileCompletionAlert({ autoDismiss }: ProfileCompletionAlertProps = {}) {
  const { data: session, isLoading } = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;

  // Check if profile is complete - required fields: name, bloodGroup, district, upazila
  const requiredFields = ['name', 'bloodGroup', 'district', 'upazila'];
  const providedFields = requiredFields.filter(field => user?.[field as keyof typeof user]);

  const completionPercentage = (providedFields.length / requiredFields.length) * 100;
  const isComplete = completionPercentage >= 100;

  if (isLoading) {
    return null;
  }

  if (isComplete) {
    return null;
  }

  const missingFields = requiredFields.filter(field => !(user?.[field as keyof typeof user]));

  return (
    <div className={cn(
      "rounded-lg border border-pink-200 p-4 sm:p-6 bg-pink-50 text-pink-600 dark:bg-pink-950 dark:text-pink-400",
      "border-t-4",
    )}>
      <div className="flex items-start gap-3">
        <Info className="size-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-medium text-sm">Complete your profile</p>
          <p className="text-xs text-pink-400 mt-0.5">
            Your profile is {completionPercentage.toFixed(0)}% complete. Please add
            the missing information to access all features.
          </p>
          <div className="mt-3 flex gap-2">
            {providedFields.map((field, i) => (
              <span key={i} className="text-xs text-pink-300">
                {field}: ✓
              </span>
            ))}
            {missingFields.map((field, i) => (
              <span key={i + providedFields.length} className="text-xs text-pink-300">
                {field}: 
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}