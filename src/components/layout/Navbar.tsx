"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, LogOut, Menu, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

/* ---------------- Session (placeholder) ---------------- */

interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
}
interface Session {
  user: SessionUser | null;
}

// Replace with BetterAuth's useSession()
function useSession(): { data: Session | null } {
  return { data: null };
}

/* ---------------- Helpers ---------------- */

function getInitials(name?: string | null, email?: string | null): string {
  if (name?.trim()) {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? (parts[0][0] + parts[1][0]).toUpperCase()
      : name.slice(0, 2).toUpperCase();
  }
  if (email?.trim()) return email.slice(0, 2).toUpperCase();
  return "??";
}

interface NavLinkItem {
  href: string;
  label: string;
}

const PUBLIC_LINKS: ReadonlyArray<NavLinkItem> = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
];

const MEMBER_LINKS: ReadonlyArray<NavLinkItem> = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/funding", label: "Funding" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600/50";

/* ---------------- Navbar ---------------- */

export function Navbar() {
  const pathname = usePathname() ?? "";
  const { data: session } = useSession();
  const user = session?.user ?? null;
  const isLoggedIn = !!user;
  const links = isLoggedIn ? MEMBER_LINKS : PUBLIC_LINKS;

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownTriggerRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setIsMenuOpen(false);
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  // Close mobile menu on route change
  useEffect(() => {
    const closeAll = () => {
      setIsMenuOpen(false);
      setIsDropdownOpen(false);
    };
    closeAll();
  }, [pathname]);

  // Escape closes the mobile menu and the user dropdown
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (isDropdownOpen) {
        setIsDropdownOpen(false);
        dropdownTriggerRef.current?.focus();
      }
      if (isMenuOpen) setIsMenuOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen, isDropdownOpen]);

  // Lock body scroll only while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // Close the user dropdown on outside click
  useEffect(() => {
    if (!isDropdownOpen) return;
    function onMouseDown(e: MouseEvent) {
      const target = e.target as Node;
      const inside =
        dropdownRef.current?.contains(target) ||
        dropdownTriggerRef.current?.contains(target);
      if (!inside) setIsDropdownOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [isDropdownOpen]);

  const handleLogout = () => {
    // TODO: BetterAuth signOut()
    setIsDropdownOpen(false);
  };

  /* ---------------- Avatar ---------------- */

  const renderAvatar = () =>
    user?.image ? (
      <Image
        src={user.image}
        alt=""
        width={28}
        height={28}
        className="size-7 rounded-full object-cover"
      />
    ) : (
      <div className="flex size-7 items-center justify-center rounded-full bg-pink-600 text-xs font-semibold text-white">
        {getInitials(user?.name, user?.email)}
      </div>
    );

  /* ---------------- SECTION 1: Logo (left) ---------------- */

  const renderLogoSection = () => (
    <div className="flex items-center justify-self-start">
      <Link
        href="/"
        aria-label="BloodLink home"
        onClick={closeMenu}
        className={cn("flex items-center rounded-lg", focusRing)}
      >
        <Image
          src="/logo-light.png"
          alt="DropLife"
          width={160}
          height={48}
          priority
          className="block h-8 w-auto object-contain sm:h-10 dark:hidden"
        />
        <Image
          src="/logo-dark.png"
          alt=""
          aria-hidden="true"
          width={160}
          height={48}
          priority
          className="hidden h-8 w-auto object-contain sm:h-10 dark:block"
        />
      </Link>
    </div>
  );

  /* ---------------- SECTION 2: Navigation links (center) ---------------- */

  const renderNavSection = () => (
    <nav
      aria-label="Main"
      className="hidden items-center justify-center gap-1 justify-self-center md:flex"
    >
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          aria-current={isActive(link.href) ? "page" : undefined}
          className={cn(
            "rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150",
            focusRing,
            isActive(link.href)
              ? "bg-pink-600/10 text-pink-600 dark:bg-pink-600/20 dark:text-pink-400"
              : "text-foreground/90 hover:text-pink-600 dark:text-foreground dark:hover:text-pink-400",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );

  /* ---------------- SECTION 3: Actions (right) ---------------- */

  const renderUserMenu = () => (
    <div className="relative">
      <button
        ref={dropdownTriggerRef}
        type="button"
        onClick={() => setIsDropdownOpen((p) => !p)}
        aria-expanded={isDropdownOpen}
        aria-haspopup="menu"
        aria-controls="user-menu"
        className={cn(
          "flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-medium transition-colors duration-200 sm:px-3",
          "text-foreground hover:bg-muted dark:hover:bg-muted/50",
          focusRing,
        )}
      >
        {renderAvatar()}
        <span className="hidden max-w-[120px] truncate sm:block">
          {user?.name ?? user?.email ?? "Account"}
        </span>
        <ChevronDown className="size-4" aria-hidden="true" />
      </button>

      {isDropdownOpen && (
        <div
          ref={dropdownRef}
          id="user-menu"
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1 shadow-xl dark:border-white/10 dark:bg-[#0b0f1a]"
        >
          <Link
            href="/dashboard"
            role="menuitem"
            onClick={() => setIsDropdownOpen(false)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition-colors",
              "hover:bg-pink-600 hover:text-white",
              focusRing,
            )}
          >
            <User className="size-4" aria-hidden="true" />
            Dashboard
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive transition-colors",
              "hover:bg-destructive/10",
              focusRing,
            )}
          >
            <LogOut className="size-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      )}
    </div>
  );

  const renderActionsSection = () => (
    <div className="flex items-center gap-2 justify-self-end sm:gap-3">
      <ThemeToggle />

      {isLoggedIn ? (
        renderUserMenu()
      ) : (
        <>
          <Link
            href="/login"
            className={cn(
              "hidden h-10 items-center rounded-xl px-4 text-sm font-medium text-foreground transition-colors duration-200 md:inline-flex",
              "hover:bg-muted dark:hover:bg-muted/50",
              focusRing,
            )}
          >
            Login
          </Link>
          <Link
            href="/register"
            className={cn(
              "hidden h-10 items-center rounded-xl bg-pink-600 px-4 text-sm font-medium text-white transition-colors duration-200 md:inline-flex",
              "hover:bg-pink-700",
              focusRing,
            )}
          >
            Join as a donor
          </Link>
        </>
      )}

      {/* Hamburger: mobile only */}
      <button
        type="button"
        onClick={() => setIsMenuOpen((p) => !p)}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        className={cn(
          "flex size-10 items-center justify-center rounded-xl transition-colors duration-200 md:hidden",
          "hover:bg-muted dark:hover:bg-muted/50",
          focusRing,
        )}
      >
        {isMenuOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  /* ---------------- Mobile panel (same header, no second bar) ---------------- */

  const renderMobilePanel = () => (
    <>
      {/* Backdrop: absolute (not fixed) because the header uses backdrop-blur */}
      <div
        className="absolute inset-x-0 top-full h-dvh bg-black/40 md:hidden"
        onClick={closeMenu}
        aria-hidden="true"
      />
      <div
        id="mobile-menu"
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-slate-200 bg-white px-4 py-4 shadow-xl dark:border-white/10 dark:bg-[#0b0f1a] sm:px-6 md:hidden"
      >
        <nav aria-label="Mobile" className="space-y-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "flex w-full items-center rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                focusRing,
                isActive(link.href)
                  ? "bg-pink-600 text-white"
                  : "text-foreground hover:bg-muted dark:hover:bg-muted/50",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {!isLoggedIn && (
          <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 dark:border-white/10">
            <Link
              href="/login"
              onClick={closeMenu}
              className={cn(
                "flex h-11 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-medium text-foreground dark:border-white/15",
                focusRing,
              )}
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className={cn(
                "flex h-11 w-full items-center justify-center rounded-xl bg-pink-600 text-sm font-medium text-white hover:bg-pink-700",
                focusRing,
              )}
            >
              Join as a donor
            </Link>
          </div>
        )}
      </div>
    </>
  );

  /* ---------------- Render ---------------- */

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-[#0b0f1a]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {renderLogoSection()}
        {renderNavSection()}
        {renderActionsSection()}
      </div>
      {isMenuOpen && renderMobilePanel()}
    </header>
  );
}
