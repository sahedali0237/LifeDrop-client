import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface FooterLink {
  href: string;
  label: string;
}

const QUICK_LINKS: ReadonlyArray<FooterLink> = [
  { href: "/", label: "Home" },
  { href: "/donation-requests", label: "Donation Requests" },
  { href: "/search", label: "Search Donors" },
];

const GET_INVOLVED: ReadonlyArray<FooterLink> = [
  { href: "/register", label: "Become a Donor" },
  { href: "/donation-requests", label: "Request Blood" },
  { href: "/register", label: "Volunteer" },
];

const SOCIAL_LINKS: ReadonlyArray<{
  icon: React.ReactNode;
  href: string;
  label: string;
}> = [];

const CONTACT_INFO: ReadonlyArray<{
  icon: React.ReactNode;
  label: string;
}> = [];

const linkClass = cn(
  "text-sm transition-colors duration-200",
  "text-slate-600 hover:text-[#e4002b]",
  "dark:text-slate-400 dark:hover:text-red-400",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/50 rounded-sm",
);

const headingClass =
  "mb-6 text-sm font-semibold uppercase tracking-wider text-[#140a0c] dark:text-white";

/**
 * Renders both logos and lets Tailwind's `dark:` variant show the right one.
 * - logo-light.png -> shown in the light theme
 * - logo-dark.png  -> shown in the dark theme
 * If your files are named the other way around, swap the two `src` values.
 */
function ThemedLogo({ className }: { className?: string }) {
  return (
    <>
      <Image
        src="/logo-light.png"
        alt="LifeDrop"
        width={160}
        height={48}
        className={cn("h-8 w-auto object-contain dark:hidden", className)}
      />
      <Image
        src="/logo-dark.png"
        alt=""
        aria-hidden="true"
        width={160}
        height={48}
        className={cn("hidden h-8 w-auto object-contain dark:block", className)}
      />
    </>
  );
}

export default function Footer() {
  return (
    <footer
      className={cn(
        "w-full transition-colors duration-300",
        "bg-[#fae6e7] text-[#140a0c]",
        "dark:bg-[#080b14] dark:text-white",
      )}
    >
      {/* TOP CTA SECTION */}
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
              )}
            >
              Become a Donor
            </Link>
          </div>
        </div>
      </section>

      {/* MAIN FOOTER */}
      <section className="border-b border-slate-200 px-4 py-12 transition-colors duration-300 dark:border-white/10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {/* BRAND */}
            <div>
              <Link
                href="/"
                aria-label="LifeDrop home"
                className="mb-3 inline-flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/50"
              >
                <ThemedLogo />
              </Link>

              <p className="mb-2 text-sm font-semibold tracking-tight text-[#e4002b]">
                Every Drop Can Save a Life.
              </p>

              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Connecting donors, hospitals, and volunteers to save lives — one
                drop at a time.
              </p>
            </div>

            {/* QUICK LINKS */}
            <div>
              <h3 className={headingClass}>Quick Links</h3>

              <nav className="flex flex-col gap-3" aria-label="Quick links">
                {QUICK_LINKS.map((link) => (
                  <Link key={link.href} href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* GET INVOLVED */}
            <div>
              <h3 className={headingClass}>Get Involved</h3>

              <nav className="flex flex-col gap-3" aria-label="Get involved">
                {GET_INVOLVED.map((link) => (
                  <Link key={link.label} href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* CONNECT WITH US */}
            <div>
              <h3 className={headingClass}>Connect With Us</h3>

              {SOCIAL_LINKS.length > 0 && (
                <div className="mb-6 flex gap-3">
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.href}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className={cn(
                        "flex size-10 items-center justify-center rounded-xl transition-colors duration-200",
                        "bg-slate-100 text-slate-600 hover:bg-[#e4002b] hover:text-white",
                        "dark:bg-white/10 dark:text-slate-300 dark:hover:bg-[#e4002b] dark:hover:text-white",
                      )}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              )}

              {CONTACT_INFO.length > 0 && (
                <div className="space-y-3">
                  {CONTACT_INFO.map((contact) => (
                    <div
                      key={contact.label}
                      className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400"
                    >
                      {contact.icon}
                      <span>{contact.label}</span>
                    </div>
                  ))}
                </div>
              )}

              {SOCIAL_LINKS.length === 0 && CONTACT_INFO.length === 0 && (
                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Stay connected with LifeDrop and be part of a community that
                  saves lives.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* BOTTOM FOOTER BAR */}
      <section className="px-4 py-8 transition-colors duration-300 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <p className="text-center text-sm text-slate-500 dark:text-slate-400">
              &copy; 2026 LifeDrop. All rights reserved.
            </p>
          </div>
        </div>
      </section>
    </footer>
  );
}
