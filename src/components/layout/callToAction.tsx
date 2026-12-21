"use client";

import { Suspense } from "react";
import { useStore } from "better-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

const sessionStore = authClient.$store.atoms.session;

const CallToActionSection = () => (
  <Suspense fallback={null}>
    <CallToActionContent />
  </Suspense>
);

const CallToActionContent = () => {
  const { data: session } = useStore(sessionStore);
  const pathname = usePathname() ?? "";

  const isLoggedIn = !!session?.user;
  const isAuthPage = pathname === "/login" || pathname === "/register";

  // Hide the CTA for logged-in users and on the sign-in / register pages
  if (isLoggedIn || isAuthPage) return null;

  return (
    <div>
        <section className="border-b border-slate-200 px-4 py-12 transition-colors duration-300 dark:border-white/10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl text-center">
            <h2 className="text-2xl font-bold leading-tight tracking-tight text-[#140a0c] dark:text-white sm:text-3xl lg:text-4xl">
              A Little Kindness Can Save a Life.
            </h2>

            <p className="mx-auto mt-4 max-w-3xl text-lg leading-relaxed text-slate-600 dark:text-slate-400 sm:text-xl">
              Your one donation could give someone another chance at life. Be the
              reason someone smiles again.
            </p>

            <div className="mt-8 flex justify-center">
              <Link
                href="/register"
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl bg-[#e4002b] px-6 py-3 text-sm font-semibold text-white shadow-sm",
                  "transition-all duration-200 hover:bg-[#c50024] hover:shadow-md",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/60 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080b14]",
                )}>
                Become a Donor
              </Link>
            </div>
          </div>
        </section>
      </div>
  );
};

export default CallToActionSection;