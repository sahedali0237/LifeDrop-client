"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { User, LayoutDashboard, BarChart3, Users, Mail, Heart, Shield, Folder, ShieldCheck, LucideIcon } from "lucide-react";

interface NavLink {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect?: () => void;
}

const DASHBOARD_NAV_LINKS = {
  donor: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }),
    { href: "/dashboard/my-donation-requests", label: "My Requests", icon: Folder }),
  ],
  volunteer: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }),
    { href: "/dashboard/all-requests", label: "All Requests", icon: Folder }),
    { href: "/funding", label: "Funding", icon: Heart }),
  ],
  admin: [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard }),
    { href: "/dashboard/all-requests", label: "All Requests", icon: Folder }),
    { href: "/dashboard/all-users", label: "All Users", icon: Users }),
    { href: "/dashboard/funding", label: "Funding", icon: Heart }),
  ],
};

export function DashboardSidebar({ role }: { role: string }) {
  const links = DASHBOARD_NAV_LINKS[role as keyof typeof DASHBOARD_NAV_LINKS] || DASHBOARD_NAV_LINKS.donor;

  return (
    <nav className="bg-background border-r border-border w-64 h-screen shadow-lg shrink-0 flex flex-col">
      <div className="flex flex-col items-start gap-2 px-3 py-4 border-b border-border">
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent",
            "group-hover:bg-accent/20 dark:group-hover:bg-accent/20 dark:text-foreground",
          )}
        >
          <LayoutDashboard className="size-4" />
          <span className="hidden sm:inline">LifeDrop</span>
        </Link>
      </div>

      <ul className="flex-1 flex flex-col gap-1 px-2">
        {links.map((link, index) => (
          <li key={index} className="group">
            <Link
              href={link.href}
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted/50 dark:hover:bg-muted/50/20",
                "group-hover:text-primary dark:group-hover:text-primary/90",
              )}
            >
              <link.icon className="size-4 shrink-0" />
              <span>{link.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}