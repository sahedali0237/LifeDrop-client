"use client";

import { cn } from "@/lib/utils";
import { Heart, Users, Calendar, Shield } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trending?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  bg?: "default" | "pink" | "green" | "blue" | "purple";
}

const statBgClasses: Record<Exclude<StatsCardProps["bg"], undefined>, string> = {
  default: "bg-card",
  pink: "bg-pink-50 text-pink-600",
  green: "bg-green-50 text-green-600",
  blue: "bg-blue-50 text-blue-600",
  purple: "bg-purple-50 text-purple-600",
};

export function StatsCard({
  title,
  value,
  subtitle,
  trending,
  icon: IconComponent = Users,
  bg = "default",
}: StatsCardProps) {
  const bgClass = statBgClasses[bg];

  return (
    <div className={cn(
      "bg-background rounded-lg border p-4 sm:p-6 shadow-sm hover:bg-muted/50 dark:hover:bg-white/10 transition-colors duration-200",
      bgClass,
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <IconComponent className="size-4 flex-shrink-0 mt-0.5" />
          <div className="mt-1">
            <p className="text-sm font-medium truncate">{title}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{value}</span>
          {trending && (
            <Heart className="size-3 text-pink-500" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}