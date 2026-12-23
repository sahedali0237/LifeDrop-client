"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { User, LogOut, ShieldCheck, Grid } from "lucide-react";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";

interface UserMenuProps {
  /** Optional custom onSignOut callback; if not provided, uses authClient.signOut */
  onSignOut?: () => Promise<void>;
}

/**
 * Profile button and dropdown for the navbar.
 * Shows avatar + "Hi! name" when logged in, with a pill-shaped button.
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
      await authClient.signOut();
      router.push("/login");
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  return (
    <div className="relative">
      {/* Pill-shaped profile button — pink/orange with circular avatar + name */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsDropdownOpen((p) => !p)}
        aria-expanded={isDropdownOpen}
        aria-haspopup="menu"
        aria-controls="user-menu-dropdown"
        className={cn(
          "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50",
          "bg-pink-100 dark:bg-[#2a2e40]",
          "hover:bg-pink-200 dark:hover:bg-gray-700",
          "text-gray-800 dark:text-white",
        )}
      >
        {/* Circular avatar on the left */}
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt="User profile"
            className="size-7 rounded-full object-cover flex-shrink-0"
          />
        ) : (
          <div
            className={cn(
              "size-7 rounded-full bg-pink-300 text-xs font-semibold flex items-center justify-center flex-shrink-0",
              initials ? `font-semibold` : "",
            )}
          >
            {initials || "?"}
          </div>
        )}

        <span className="line-clamp-1 truncate font-serif">
          Hi! {displayName}
        </span>

        <Grid className="size-3.5 ml-2 opacity-50 hidden" aria-hidden="true" />
      </button>

      {/* Dropdown menu */}
      {isDropdownOpen && (
        <div
          ref={dropdownRef}
          id="user-menu-dropdown"
          role="menu"
          className={cn(
            "hidden sm:block sm:w-64 absolute top-full left-0 z-50 mt-2 rounded-lg border border-slate-200 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-[#0b0f1a]",
            "flex",
            "flex-col",
            "animate-in",
            "transition-transform",
          )}
        >
          {/* User Information Section */}
          <div className="space-y-1 pb-2 border-b border-slate-100 dark:border-white/20 mb-4">
            <div className="flex items-center gap-3">
              <User className="size-4 text-pink-500" aria-hidden="true" />
              <span className="text-sm font-medium font-serif text-gray-900 dark:text-white">
                {displayName}
              </span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-300">
              <span className="truncate font-serif">
                {user?.email || ""}
              </span>
            </div>
            {/* Role badge */}
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-pink-500" aria-hidden="true" />
              <span className="text-xs font-medium font-serif bg-pink-100 text-pink-700 rounded px-2.5 py-0.5">
                {user?.role || "Donor"}
              </span>
            </div>
          </div>

          {/* Divider */}
          <hr className="my-2 border-y border-slate-100 dark:border-white/20" />

          {/* Navigation Section */}
          <div className="space-y-1">
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setIsDropdownOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-pink-50 dark:hover:bg-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500/50",
              )}
            >
              <Grid className="size-4" aria-hidden="true" />
              Dashboard
            </Link>
          </div>

          {/* Divider */}
          <hr className="my-2 border-y border-slate-100 dark:border-white/20" />

          {/* Account Section */}
          <div className="space-y-1 text-sm">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-100 dark:hover:bg-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50",
              )}
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}