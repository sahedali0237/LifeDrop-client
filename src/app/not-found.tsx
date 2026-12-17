import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "404 | LifeDrop",
  description:
    "Page not found — Find your way back to saving lives with LifeDrop.",
};

export default function NotFound() {
  return (
    <>
      <section
        aria-label="Page not found"
        className={cn(
          "flex-1 flex flex-col items-center justify-center relative",
          "px-4 py-12 sm:px-6 lg:px-8 min-h-[calc(100dvh-4rem)]",
          "bg-[#fae6e7] text-[#140a0c] transition-colors duration-300",
          "dark:bg-[#080b14] dark:text-white",
        )}
      >
        {/* ============ Decorative blood-drop elements (behind content) ============ */}
        <div className="absolute inset-0 overflow-hidden pointer-events-hidden -z-10">
          {/* Large soft pink decorative drop (top-left) */}
          <div
            className={cn(
              "absolute top-[-10%] left-[-10%] w-160 h-160 rounded-full",
              "bg-[#e4002b]/5 blur-[90px]",
              "dark:bg-[#e4002b]/10",
              "animate-float",
            )}
            aria-hidden="true"
          />
          {/* Soft pink decorative drop (bottom-right) */}
          <div
            className={cn(
              "absolute bottom-[-15%] right-[-10%] w-lg h-128 rounded-full",
              "bg-[#e4002b]/8 blur-[72px]",
              "dark:bg-[#e4002b]/20",
              "animate-float",
            )}
            style={{ animationDelay: "2s" }}
            aria-hidden="true"
          />
        </div>

        {/* ============ Content ============ */}
        <div className="relative z-10 max-w-md text-center space-y-8">
          {/* Large 404 typography */}
          <div className="flex items-baseline justify-center gap-1">
            <span className="font-poppins font-black text-9xl lg:text-[8rem] tracking-tighter text-[#e4002b]">
              4
            </span>
            <span
              className={cn(
                "font-poppins font-black text-9xl lg:text-[8rem] tracking-tighter",
                "text-[#140a0c]",
                "dark:text-white",
              )}
            >
              04
            </span>
          </div>

          <h1
            className={cn(
              "font-poppins text-3xl lg:text-4xl font-bold tracking-tight",
              "text-[#140a0c] dark:text-white",
            )}
          >
            Oops! Page Not Found
          </h1>

          <p
            className={cn(
              "mt-2 text-lg leading-relaxed max-w-sm mx-auto",
              "text-slate-600 dark:text-slate-400",
            )}
          >
            Looks like this page has gone missing. <br />
            Don&apos;t worry, you can still find your way back to saving lives
            with LifeDrop.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center w-full">
            <Link
              href="/"
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-xl",
                "bg-[#e4002b] px-6 py-3 text-sm font-semibold text-white shadow-sm",
                "transition-all duration-200 hover:bg-[#c50024] hover:shadow-md",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/60 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080b14]",
                "w-full sm:w-auto",
              )}
            >
              Back to Home
            </Link>
            <Link
              href="/donation-requests"
              className={cn(
                "inline-flex items-center justify-center gap-2 rounded-xl",
                "border border-[#e4002b] bg-transparent px-6 py-3 text-sm font-semibold text-[#e4002b] shadow-sm",
                "transition-all duration-200 hover:bg-[#e4002b] hover:text-white",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e4002b]/60 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080b14]",
                "w-full sm:w-auto",
              )}
            >
              Explore Blood Requests
            </Link>
          </div>
        </div>

        {/* ============ Small decorative blood drops (foreground accents) ============ */}
        <div className="absolute inset-0 pointer-events-hidden -z-10">
          {[
            { top: "20%", left: "8%", size: 24, delay: "0s", opacity: 0.45 },
            { top: "55%", left: "86%", size: 16, delay: "1.5s", opacity: 0.35 },
            { top: "78%", left: "12%", size: 20, delay: "3s", opacity: 0.4 },
            { top: "30%", left: "88%", size: 12, delay: "4.5s", opacity: 0.3 },
          ].map((drop, i) => (
            <div
              key={i}
              className={cn(
                "absolute rounded-full bg-[#e4002b] blur-sm animate-pulse-slow",
                "dark:bg-red-400",
              )}
              style={{
                top: drop.top,
                left: drop.left,
                width: drop.size,
                height: drop.size,
                opacity: drop.opacity,
                animationDelay: drop.delay,
              }}
              aria-hidden="true"
            />
          ))}
        </div>
      </section>

      <style>
        {`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-14px);
          }
        }
        @keyframes pulse-slow {
          0%,
          100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.55;
            transform: scale(1.12);
          }
        }
        .animate-float {
          animation: float 7s ease-in-out infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-float,
          .animate-pulse-slow {
            animation: none !important;
          }
        }
      `}
      </style>
    </>
  );
}
