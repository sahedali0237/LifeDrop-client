"use client";

import { useContext } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "better-auth/react";
import {
  Droplet,
  Folder,
  Globe,
  LayoutDashboard,
  LogOut,
  User,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

const GENERAL = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];
const CREATE = {
  href: "/dashboard/create-donation-request",
  label: "Create Request",
  icon: Folder,
};
const MINE = {
  href: "/dashboard/my-donation-requests",
  label: "My Requests",
  icon: Folder,
};
// Removed ALL (Donation Requests) — the dashboard already shows donation requests
// const ALL = {
//   href: "/dashboard/all-blood-donation-request",
//   label: "Donation Requests",
//   icon: Folder,
// };
const ALL_REQUESTS = {
  href: "/dashboard/all-blood-donation-request",
  label: "All Donation Requests",
  icon: Droplet,
};
const ALL_USERS = {
  href: "/dashboard/all-users",
  label: "All Users",
  icon: Users,
};

const BY_ROLE = {
  admin: [ALL_REQUESTS, ALL_USERS],
  volunteer: [ALL_REQUESTS],
  donor: [MINE, CREATE, { href: "/funding", label: "Payment", icon: Globe }],
};

const item =
  "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50";

export function DashboardSidebar({
  role,
  onNavigate,
}: {
  role: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useStore(authClient.$store.atoms.session);

  const links = [
    ...GENERAL,
    ...(BY_ROLE[role as keyof typeof BY_ROLE] ?? BY_ROLE.donor),
  ];

  async function logout() {
    await authClient.signOut();
    router.push("/login"); // change if your sign-in page is /sign-in
    router.refresh();
  }

  return (
    <nav
      aria-label="Dashboard"
      className="flex h-full w-full flex-col border-r border-border bg-sidebar"
    >
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
        {links.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                item,
                pathname === href
                  ? "bg-pink-600 text-white"
                  : "text-foreground hover:bg-muted",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="border-t border-border p-3">
        <p className="truncate px-3 text-sm font-medium text-foreground">
          {session?.user?.name}
        </p>
        <p className="truncate px-3 text-xs capitalize text-muted-foreground">
          {role}
        </p>
        <button
          type="button"
          onClick={logout}
          className={cn(item, "mt-2 text-foreground hover:bg-muted")}
        >
          <LogOut className="size-4" />
          Logout
        </button>
      </div>
    </nav>
  );
}
