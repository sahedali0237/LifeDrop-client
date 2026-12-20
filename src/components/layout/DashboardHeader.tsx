"use client";

import { cn } from "@/lib/utils";
import { User, LayoutDashboard, LogOut, } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

/**
 * Maps user roles to their role-specific dashboard paths
 */
function getDashboardPath(role: string | undefined): string {
  if (!role) return "/dashboard";
  const roleToPath: Record<string, string> = {
    donor: "/donor/dashboard",
    volunteer: "/volunteer/dashboard",
    admin: "/admin/dashboard",
  };
  return roleToPath[role] || "/dashboard";
}

interface DashboardHeaderProps {
  userName?: string;
  userRole?: string;
  showProfileCompletion?: boolean;
  onSignOut?: () => Promise<void>;
}

export function DashboardHeader({
  userName,
  userRole,
  showProfileCompletion = false,
  onSignOut,
}: DashboardHeaderProps) {
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {/* Left: Breadcrumb/Title */}
        <div className="flex items-center gap-3">
          <LayoutDashboard className="size-4" />
          <h2 className="font-semibold text-lg text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground">LifeDrop</p>
        </div>

        {/* Right: User profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen((p) => !p)}
            aria-expanded={isDropdownOpen}
            aria-haspopup="menu"
            aria-controls="user-menu-dropdown"
            className={cn(
              "flex items-center gap-2 rounded-full px-2 py-1.5 text-xs font-medium transition-colors duration-200 sm:px-3",
              "text-foreground hover:bg-muted/50 dark:hover:bg-muted/50/20",
            )}
          >
            <User className="size-3.5" aria-hidden="true" />
            {userName ? (
              <span className="ml-1 text-xs font-medium truncate text-foreground">
                {userName}
              </span>
            ) : (
              <span className="text-foreground">Hi</span>
            )}
          </button>

          {isDropdownOpen && (
            <div
              id="user-menu-dropdown"
              role="menu"
              className="absolute right-0 top-full sm:right-auto sm:left-6 w-44 rounded-lg border border-border bg-card p-2 shadow-lg dark:border-border/10 mt-1 z-50"
            >
              <Link
                href={getDashboardPath(userRole)}
                role="menuitem"
                onClick={() => setIsDropdownOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50",
                  )}
              >
                <User className="size-3.5" aria-hidden="true" /> Dashboard
              </Link>
              {showProfileCompletion && (
                <Link
                  href="/dashboard"
                  role="menuitem"
                  onClick={() => setIsDropdownOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50",
                  )}
                >
                  <User className="size-3.5" aria-hidden="true" /> Complete Profile
                </Link>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsDropdownOpen(false);
                  if (onSignOut) {
                    onSignOut();
                  }
                }}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-red-400 transition-colors hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/50",
                )}
              >
                <LogOut className="size-3.5" aria-hidden="true" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
