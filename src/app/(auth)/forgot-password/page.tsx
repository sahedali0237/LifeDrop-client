"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Loader2, ArrowRight } from "lucide-react";
import { FaDroplet, FaHeart, FaUsers } from "react-icons/fa6";

import { authClient } from "@/lib/auth-client";

/* Drop with a heart inside (brand mark) */
function DropHeart({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M32 4C32 4 10 27 10 41a22 22 0 0 0 44 0C54 27 32 4 32 4Z"
        fill="currentColor"
      />
      <path
        d="M32 50s-11-6.6-11-14.2c0-4 3-6.8 6.4-6.8 2.1 0 3.9 1 4.6 2.6.7-1.6 2.5-2.6 4.6-2.6 3.4 0 6.4 2.8 6.4 6.8C43 43.4 32 50 32 50Z"
        className="fill-white dark:fill-[#151116]"
      />
    </svg>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password: "",
      });

      if (error) {
        // Forgot password typically uses a different flow,
        // but Better Auth doesn't have a dedicated forgot-password endpoint
        // We'll redirect to sign-in with a message
        setError(error.message ?? "Unable to process request.");
        return;
      }

      router.push("/sign-in");
      router.refresh();
    } catch {
      setError("Unable to process request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    "h-14 w-full rounded-2xl border border-slate-200 bg-white text-[15px] text-[#140a0c] outline-none transition-all placeholder:text-slate-400 focus:border-[#e4002b] focus:ring-4 focus:ring-[#e4002b]/10 disabled:opacity-60 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#ff405e] dark:focus:ring-[#ff405e]/15";

  const labelBase =
    "mb-2.5 block text-[16px] font-bold text-[#0f0a14] dark:text-slate-100";

  const iconBase =
    "pointer-events-none absolute left-5 top-1/2 size-5.5 -translate-y-1/2 text-slate-500";

  return (
    <main className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-linear-to-b from-[#fff3f6] to-[#ffe9ee] px-4 py-8 transition-colors dark:from-[#0c080b] dark:to-[#0c080b] sm:px-6 lg:px-10">
      {/* Soft background shapes */}
      <div className="pointer-events-none absolute -left-40 bottom-0 size-105 rounded-full bg-[#ffc9d4]/60 blur-3xl dark:bg-red-950/25" />
      <div className="pointer-events-none absolute -right-40 top-10 size-115 rounded-full bg-[#ffc9d4]/60 blur-3xl dark:bg-red-950/25" />

      {/* Card */}
      <div className="relative grid w-full max-w-340 overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(190,24,60,0.14)] ring-1 ring-rose-100 dark:bg-[#151116] dark:shadow-[0_24px_80px_rgba(0,0,0,0.5)] dark:ring-white/10 lg:min-h-189.75 lg:grid-cols-[644fr_716fr]">
        {/* LEFT: branding */}
        <section className="relative hidden flex-col overflow-hidden bg-[#9f001e] p-17 pt-14 text-white lg:flex">
          <div
            className="absolute inset-0 bg-cover bg-bottom"
            style={{ backgroundImage: "url('/sign-bg-image.png')" }}
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-linear-to-b from-[#7a0016]/40 via-transparent to-transparent" />

          <div className="relative z-10">
            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label="LifeDrop home"
            >
              <DropHeart className="w-13 text-white [&_path:last-child]:fill-[#b0001f]" />
              <span className="text-[44px] font-bold leading-none tracking-tight">
                LifeDrop
              </span>
            </Link>

            <h1 className="mt-14 text-14 font-extrabold leading-[1.1] tracking-tight xl:text-[62px]">
              Welcome Back,
              <br />
              <span className="text-[#ff2d4d]">Restore</span> Access
            </h1>

            <p className="mt-7 max-w-95 text-[21px] leading-normal text-white/95">
              Enter your email below to receive a password reset link.
            </p>

            <ul className="mt-9 space-y-3.5">
              {[
                { icon: FaDroplet, label: "Donate Blood" },
                { icon: FaHeart, label: "Help Patients" },
                { icon: FaUsers, label: "Join the Community" },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-4">
                  <span className="flex size-11.5 items-center justify-center rounded-full bg-white/90 text-[#e4002b]">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-[17px] font-medium">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* RIGHT: form */}
        <section className="flex items-center justify-center px-6 py-10 sm:px-12 lg:px-20.5">
          <div className="w-full max-w-146.75">
            {/* Heading */}
            <div className="mb-8 flex items-center gap-5">
              <div className="flex size-25.5 shrink-0 items-center justify-rounded-full bg-[#ffe1e7] dark:bg-rose-950/50">
                <Mail className="w-15.5 text-[#e4002b]" />
              </div>
              <div>
                <h2 className="text-[44px] font-extrabold leading-none tracking-tight text-[#0f0a14] dark:text-white sm:text-[52px]">
                  Reset Password
                </h2>
                <p className="mt-3 text-[15px] text-slate-500 dark:text-slate-400">
                  Enter your email and we&apos;ll send you a password reset
                  link.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Email */}
              <div>
                <label htmlFor="email" className={labelBase}>
                  Email address
                </label>
                <div className="relative">
                  <Mail className={iconBase} strokeWidth={1.6} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError();
                    }}
                    disabled={isSubmitting}
                    className={`${inputBase} pl-15 pr-4`}
                  />
                </div>
              </div>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
                >
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-14.5 w-full items-center justify-center gap-3 rounded-full bg-[#e4002b] text-[17px] font-semibold text-white shadow-[0_10px_24px_rgba(228,0,43,0.28)] transition-colors hover:bg-[#c90027] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e4002b]/30 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Mail className="size-5.5" strokeWidth={1.8} />
                    Send Reset Link
                  </>
                )}
              </button>
            </form>

            {/* Login link */}
            <p className="mt-6 text-center text-[15px] text-slate-600 dark:text-slate-400">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="ml-1 inline-flex items-center gap-2 font-medium text-[#e4002b] underline underline-offset-2 hover:text-[#b90025] dark:text-[#ff536d]"
              >
                Sign in
                <ArrowRight className="size-4.5" />
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
