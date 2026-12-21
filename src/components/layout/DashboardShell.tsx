"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { DashboardSidebar } from "./DashboardSidebar";

interface DashboardShellProps {
  children: React.ReactNode;
  role?: string;
}

export default function DashboardShell({
  children,
  role,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [menuState, setMenuState] = useState({
    pathname,
    isOpen: false,
  });
  const isMenuOpen = menuState.pathname === pathname && menuState.isOpen;

  const closeMenu = () => setMenuState({ pathname, isOpen: false });

  // Escape key closes sidebar
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar - Always Visible */}
      <aside className="hidden md:block sticky top-16 self-start h-[calc(100dvh-4rem)] w-64 shrink-0">
        <DashboardSidebar role={role ?? "donor"} />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 top-16 z-40 bg-black/50 md:hidden"
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed left-0 top-16 bottom-0 z-50 w-64 bg-sidebar shadow-xl transition-transform duration-300 ease-in-out md:hidden ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!isMenuOpen}
      >
        <DashboardSidebar role={role ?? "donor"} />
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-4 sm:p-6">
        {/* Mobile Menu Toggle */}
        <div className="mb-4 flex items-center md:hidden">
          <button
            type="button"
            onClick={() =>
              setMenuState((prev) => ({
                pathname,
                isOpen: prev.pathname === pathname ? !prev.isOpen : true,
              }))
            }
            aria-label={isMenuOpen ? "Close sidebar" : "Open sidebar"}
            aria-expanded={isMenuOpen}
            className="flex items-center justify-center rounded-lg border border-border bg-card p-2 text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            {isMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </button>

          <span className="ml-3 text-sm font-semibold text-foreground">
            LifeDrop Dashboard
          </span>
        </div>

        {children}
      </main>
    </div>
  );
}
