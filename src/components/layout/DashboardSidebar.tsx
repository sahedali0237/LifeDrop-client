"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  User,
  LayoutDashboard,
  Users,
  Folder,
  Heart,
  Globe,
  Shield,
  LogOut,
  Settings,
  Mail,
  Calendar,
  ShieldCheck,
} from "lucide-react";

interface NavLink {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect?: () => void;
}

/**
 * Centralized navigation configuration - ONE source of truth for all roles
 * Never trust client-supplied roles for authorization - role comes from backend
 */
const DASHBOARD_NAV_LINKS = {
  // General links available to ALL roles
  general: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/profile", label: "Profile", icon: User },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Request",
      icon: Folder,
    },
    { href: "/funding", label: "Funding", icon: Heart },
  ],
  // Donor-specific links
  donor: [
    {
      href: "/dashboard/my-donation-requests",
      label: "My Requests",
      icon: Folder,
    },
  ],
  // Volunteer-specific links
  volunteer: [
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Requests",
      icon: Users,
    },
  ],
  // Admin-specific links
  admin: [
    { href: "/dashboard/all-users", label: "All Users", icon: Users },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Requests",
      icon: Folder,
    },
  ],
};

/**
 * Get navigation links for a specific role
 * Role is obtained from backend authentication, never client-supplied
 */
function getNavLinks(role: string): Array<{
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> {
  const general = DASHBOARD_NAV_LINKS.general;
  let roleSpecific: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [];

  switch (role) {
    case "donor":
      roleSpecific = DASHBOARD_NAV_LINKS.donor;
      break;
    case "volunteer":
      roleSpecific = DASHBOARD_NAV_LINKS.volunteer;
      break;
    case "admin":
      roleSpecific = DASHBOARD_NAV_LINKS.admin;
      break;
    default:
      roleSpecific = DASHBOARD_NAV_LINKS.donor; // fallback to donor
  }

  // Combine general + role-specific, ensuring no duplicates
  const generalLabels = new Set(general.map((l) => l.label));
  return [
    ...general,
    ...roleSpecific.filter((l) => !generalLabels.has(l.label)),
  ];
}

export function DashboardSidebar({
  role,
  onNavigate,
}: {
  role: string;
  onNavigate?: () => void;
}) {
  const links = getNavLinks(role);

  return (
    <nav className="bg-sidebar h-full w-full border-r border-border shadow-lg flex flex-col overflow-y-auto">
      {" "}
      <div className="flex flex-col items-start gap-2 px-4 py-6 border-b border-border">
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-card/10 dark:hover:bg-card/10",
          )}
        >
          <LayoutDashboard className="size-4 text-foreground" />
          <span className="hidden sm:inline text-foreground">LifeDrop</span>
        </Link>
      </div>
      {/* Navigation Group Headings */}
      <ul className="flex-1 flex flex-col gap-1 px-2">
        {links.map((link, index) => (
          <li key={index} className="group">
            <Link
              href={link.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center rounded-md gap-3 px-3 py-2 text-xs text-uppercase tracking-wider font-medium text-foreground transition-colors hover:bg-card/10 dark:hover:bg-card/10 active:bg-card/10",
                "group-hover:text-primary dark:group-hover:text-primary/90",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50",
              )}
            >
              <link.icon className="size-3.5 shrink-0 text-foreground" />
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* Bottom: User Account Section - FIXED at bottom of sidebar */}
      <div className="mt-auto border-t border-border pt-4">
        <div className="flex items-center gap-3 px-4 py-3">
          <User className="size-3.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-foreground truncate">{role}</p>
            <p className="text-xs font-medium text-foreground truncate">
              Authenticated user
            </p>
          </div>
          <button
            onClick={() => alert("Logout clicked")}
            className="text-xs text-foreground hover:text-primary transition-colors"
            aria-label="Logout"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
