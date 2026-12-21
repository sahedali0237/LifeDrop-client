"use client";

import { useContext, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "better-auth/react";
import { Menu, X } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { DashboardSidebar } from "./DashboardSidebar";

interface Props {
  children: React.ReactNode;
}

export function DashboardShell({ children }: Props) {
  return (
    <Frame>{children}</Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session, isPending } = useStore(authClient.$store.atoms.session);
  // Stores the page the menu was opened on, so navigating closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  const sidebar = isPending ? (
    <p className="p-4 text-sm text-muted-foreground">Loading…</p>
  ) : (
    <DashboardSidebar role={session?.user?.role} onNavigate={() => setOpenOn(null)} />
  );

  return (
    <div className="flex flex-col bg-background md:flex-row">
      <aside className="hidden w-64 shrink-0 self-start md:sticky md:top-16 md:block md:h-[calc(100dvh-4rem)]">
        {sidebar}
      </aside>

      <div className="border-b border-border md:hidden">
        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-foreground"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
          Dashboard menu
        </button>
        {open && sidebar}
      </div>

      <main className="min-h-[calc(100dvh-4rem)] min-w-0 flex-1 p-4 sm:p-6">{children}</main>
    </div>
  );
}

export default DashboardShell;
