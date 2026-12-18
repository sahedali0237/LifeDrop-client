"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { User, LogOut, ChevronDown } from "lucide-react";

interface UserMenuProps {
  /** Optional custom onSignOut callback; if not provided, uses authClient.signOut */
  onSignOut?: () => Promise<void>;
}

/**
 * A reusable user menu dropdown for the navbar.
 * Shows avatar + "Hi! name" when logged in, or nothing when loading/out.
 * Handles auth loading state internally so parent doesn't flash buttons.
 */
export function UserMenu({ onSignOut }: UserMenuProps = {}) {
  // Session state — once loaded, hide the loading spinner from the parent
  const { data: session, isLoading } = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;
  const router = useRouter();

  // "Hi! name" text: priority = displayName > name > email prefix before "@"
  const displayName =
    user?.displayName ?? user?.name ?? (user?.email?.split("@")[0] ?? "");

  // Avatars: use image if available, otherwise initials fallback
  const avatarSrc = user?.image ?? undefined;
  const initials =
    user?.name?.split(/\s+/).reduce((a: string, b: string) => a + b[0], "") ??
    "";

  // Dropdown refs
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Close on Escape
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setIsDropdownOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isDropdownOpen]);

  // Close on outside click
  useEffect(() => {
    if (isLoading || !isDropdownOpen) return;
    function onMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      const inside =
        dropdownRef.current?.contains(target) ||
        triggerRef.current?.contains(target);
      if (!inside) setIsDropdownOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [isLoading, isDropdownOpen]);

  // If auth is still loading, render nothing (parent should show its own loading state)
  if (isLoading) {
    return null;
  }

  // Sign out handler
  const handleSignOut = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDropdownOpen(false);
    try {
      if (onSignOut) {
        await onSignOut();
      } else {
        // Default: redirect to login (better-auth sign-out handled by server)
        router.push("/login");
      }
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  return (
    <div className="relative">
      {/* Avatar button — shows image or initials circular fallback */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsDropdownOpen((p) => !p)}
        aria-expanded={isDropdownOpen}
        aria-haspopup="menu"
        aria-controls="user-menu-dropdown"
        className={cn(
          "flex size-10 items-center justify-center rounded-full overflow-hidden transition-colors sm:w-10 sm:h-10",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600/50",
          isDropdownOpen ? "bg-pink-100" : "bg-muted",
          "hover:bg-pink-100 dark:hover:bg-white/10",
        )}
      >
        {/* On small screens (sm), show only avatar; hide "Hi! name" text */}
        {!isDropdownOpen && (
          <div className="flex size-7 items-center justify-center">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt=""
                className="size-7 rounded-full object-cover"
              />
            ) : (
              <div
                className={cn(
                  "size-7 rounded-full bg-pink-600 text-xs font-semibold text-white",
                  initials ? `font-semibold` : "",
                )}
              >
                {initials || "?"}
              </div>
            )}
          </div>
        )}

        {/* When dropdown is open, show name next to avatar */}
        {isDropdownOpen && (
          <span className="ml-2 text-sm font-medium truncate">
            Hi! {displayName}
          </span>
        )}
        <ChevronDown className="size-3.5 ml-2 opacity-50" aria-hidden="true" />
      </button>

      {/* Dropdown menu */}
      {isDropdownOpen && (
        <div
          ref={dropdownRef}
          id="user-menu-dropdown"
          role="menu"
          className="absolute right-0 top-full sm:right-auto sm:left-6 w-44 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-white/10 dark:bg-[#0b0f1a] mt-1 z-50"
        >
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setIsDropdownOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-pink-50 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600/50",
            )}
          >
            <User className="size-4" aria-hidden="true" />
            Dashboard
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm text-destructive transition-colors hover:bg-red-100 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/50",
            )}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}