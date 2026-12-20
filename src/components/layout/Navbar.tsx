"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useStore } from "better-auth/react";

import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";
import { authClient } from "@/lib/auth-client";

const USER_ROLES = {
  DONOR: "donor",
  VOLUNTEER: "volunteer",
  ADMIN: "admin",
} as const;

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

const ADMIN_LINKS: ReadonlyArray<NavLinkItem> = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/funding", label: "Funding" },
  { href: "/dashboard/all-users", label: "All Users" },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-600/50";

function NavbarContent() {
  const pathname = usePathname() ?? "";

  const { data: session } = useStore(authClient.$store.atoms.session);

  const user = session?.user ?? null;
  const isLoggedIn = !!user;

  const isAdmin = user?.role === USER_ROLES.ADMIN;
  const isVolunteer = user?.role === USER_ROLES.VOLUNTEER;
  const isDonor = user?.role === USER_ROLES.DONOR;

  const links = isAdmin
    ? ADMIN_LINKS
    : isVolunteer || isDonor
      ? MEMBER_LINKS
      : PUBLIC_LINKS;

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    if (!isMenuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md dark:border-white/10 dark:bg-[#0b0f1a]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-8">
        {/* Logo */}
        <div className="flex items-center justify-self-start">
          <Link
            href="/"
            aria-label="LifeDrop home"
            onClick={closeMenu}
            className={cn("flex items-center rounded-lg", focusRing)}
          >
            <Image
              src="/logo-light.png"
              alt="LifeDrop"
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

        {/* Desktop Navigation */}
        <nav
          aria-label="Main"
          className="hidden items-center justify-center gap-1 justify-self-center md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150",
                focusRing,
                isActive(link.href)
                  ? "bg-pink-600 text-white"
                  : "text-foreground hover:bg-muted",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 justify-self-end sm:gap-3">
          <ThemeToggle />

          {isLoggedIn ? (
            <UserMenu />
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  "hidden h-10 items-center rounded-xl px-4 text-sm font-medium text-foreground transition-colors md:inline-flex",
                  "hover:bg-muted dark:hover:bg-muted/50",
                  focusRing,
                )}
              >
                Login
              </Link>

              <Link
                href="/register"
                className={cn(
                  "hidden h-10 items-center rounded-xl bg-pink-600 px-4 text-sm font-medium text-white transition-colors md:inline-flex",
                  "hover:bg-pink-700",
                  focusRing,
                )}
              >
                Join as a donor
              </Link>
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            className={cn(
              "flex size-10 items-center justify-center rounded-xl transition-colors md:hidden",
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
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <>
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
      )}
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-50 h-16 border-b border-slate-200 bg-white/80 dark:border-white/10 dark:bg-[#0b0f1a]/80" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
