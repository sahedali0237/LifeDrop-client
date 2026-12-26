"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { FaDroplet, FaHeart, FaUsers, FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";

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

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<
    "google" | "github" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = "/";
  const isBusy = isSubmitting || socialLoading !== null;

  /* Social sign-in (Better Auth) */
  const handleSocialSignIn = async (provider: "google" | "github") => {
    setError(null);
    setSocialLoading(provider);
    // callbackURL must be the full frontend origin so Better Auth redirects
    // back to the frontend (not the backend) after OAuth completes.
    const callbackURL = `${window.location.origin}/`;
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL,
    });
    if (error) {
      setError(error.message ?? "Unable to continue with this provider.");
      setSocialLoading(null);
    }
  };

  /* Email + password sign-in (Better Auth) */
  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });

      if (error) {
        setError(error.message ?? "Invalid email or password.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    "h-[58px] w-full rounded-2xl border border-slate-200 bg-white text-[15px] text-[#140a0c] outline-none transition-all placeholder:text-slate-400 focus:border-[#e4002b] focus:ring-4 focus:ring-[#e4002b]/10 disabled:opacity-60 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#ff405e] dark:focus:ring-[#ff405e]/15";

  const socialBase =
    "flex h-[58px] items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-4 text-[15px] font-semibold text-[#140a0c] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e4002b]/15 disabled:opacity-50 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:hover:bg-white/5";

  return (
    <main className="relative flex min-h-[calc(100vh-5rem)] items-center justify-center overflow-hidden bg-linear-to-b from-[#fff3f6] to-[#ffe9ee] px-4 py-8 transition-colors dark:from-[#0c080b] dark:to-[#0c080b] sm:px-6 lg:px-10">
      {/* Soft background shapes */}
      <div className="pointer-events-none absolute -left-40 bottom-0 size-105 rounded-full bg-[#ffc9d4]/60 blur-3xl dark:bg-red-950/25" />
      <div className="pointer-events-none absolute -right-40 top-10 size-115 rounded-full bg-[#ffc9d4]/60 blur-3xl dark:bg-red-950/25" />
      <DropHeart className="pointer-events-none absolute left-[3%] top-[22%] hidden w-10 text-[#ffc2cf] dark:text-red-900/40 xl:block" />
      <DropHeart className="pointer-events-none absolute left-[2.5%] top-[44%] hidden w-11 text-[#ffc2cf] dark:text-red-900/40 xl:block" />
      <DropHeart className="pointer-events-none absolute right-[2%] top-[56%] hidden w-12 text-[#ffc2cf] dark:text-red-900/40 xl:block" />

      {/* Card */}
      <div className="relative grid w-full max-w-340 overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(190,24,60,0.14)] ring-1 ring-rose-100 dark:bg-[#151116] dark:shadow-[0_24px_80px_rgba(0,0,0,0.5)] dark:ring-white/10 lg:min-h-189.75 lg:grid-cols-[644fr_716fr]">
        {/* LEFT: branding */}
        <section className="relative flex min-h-125 flex-col justify-between overflow-hidden bg-[#9f001e] p-8 text-white sm:p-10 lg:min-h-full lg:p-12">
          {/* Background image */}
          <div
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: "url('/sign-bg-image.png')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
            aria-hidden="true"
          />

          {/* Left content */}
          <div className="relative z-10">
            {/* Brand */}
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-white/30 bg-black/15 backdrop-blur-sm">
                <FaDroplet className="size-7 text-white" />
              </div>

              <span className="text-3xl font-bold tracking-tight drop-shadow-md">
                LifeDrop
              </span>
            </Link>

            {/* Heading */}
            <div className="mt-12 max-w-lg sm:mt-16">
              <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight drop-shadow-md sm:text-5xl xl:text-[58px]">
                Together,
                <br />
                <span className="text-[#ff405e]">We Save</span> Lives
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-white drop-shadow-md sm:text-lg">
                Log in to continue your journey in building a healthier and
                kinder community.
              </p>
            </div>

            {/* Features */}
            <div className="mt-10 space-y-4 sm:mt-12">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full border border-white/40 bg-black/15 backdrop-blur-md">
                  <FaDroplet className="size-5 text-white" />
                </div>
                <span className="text-sm font-medium text-white drop-shadow-md sm:text-base">
                  Donate Blood
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full border border-white/40 bg-black/15 backdrop-blur-md">
                  <FaHeart className="size-5 text-white" />
                </div>
                <span className="text-sm font-medium text-white drop-shadow-md sm:text-base">
                  Help Patients
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full border border-white/40 bg-black/15 backdrop-blur-md">
                  <FaUsers className="size-5 text-white" />
                </div>
                <span className="text-sm font-medium text-white drop-shadow-md sm:text-base">
                  Build a Healthier Society
                </span>
              </div>
            </div>
          </div>

          {/* Bottom text */}
          <div className="relative z-10 mt-12">
            <p className="text-sm font-medium text-white drop-shadow-md">
              Every Drop Can Save a Life.
            </p>
          </div>
        </section>

        {/* RIGHT: form */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-20.5">
          <div className="w-full max-w-146.75">
            {/* Heading */}
            <div className="mb-10 flex items-center gap-5">
              <div className="flex size-25.5 shrink-0 items-center justify-center rounded-full bg-[#ffe1e7] dark:bg-rose-950/50">
                <DropHeart className="w-15.5 text-[#e4002b]" />
              </div>
              <div>
                <h2 className="text-[44px] font-extrabold leading-none tracking-tight text-[#0f0a14] dark:text-white sm:text-[52px]">
                  Sign In
                </h2>
                <p className="mt-3 text-[15px] text-slate-500 dark:text-slate-400">
                  Welcome back! Log in to access your account.
                </p>
              </div>
            </div>

            <form onSubmit={handleSignIn} className="space-y-6" noValidate>
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-3 block text-[17px] font-bold text-[#0f0a14] dark:text-slate-100"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-5 top-1/2 size-5.5 -translate-y-1/2 text-slate-500"
                    strokeWidth={1.6}
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                    }}
                    disabled={isBusy}
                    className={`${inputBase} pl-15 pr-4`}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-3 block text-[17px] font-bold text-[#0f0a14] dark:text-slate-100"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-5 top-1/2 size-5.5 -translate-y-1/2 text-slate-500"
                    strokeWidth={1.6}
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    disabled={isBusy}
                    className={`${inputBase} pl-15 pr-14`}
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 transition-colors hover:text-[#e4002b] dark:text-slate-400"
                  >
                    {showPassword ? (
                      <Eye className="size-5.5" strokeWidth={1.6} />
                    ) : (
                      <EyeOff className="size-5.5" strokeWidth={1.6} />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember + forgot */}
              <div className="flex items-center justify-between gap-3 text-[15px]">
                <label className="flex cursor-pointer items-center gap-3 text-[#0f0a14] dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="size-5.5 cursor-pointer rounded-md accent-[#e4002b]"
                  />
                  Remember me
                </label>
                <Link
                  href="/forgot-password"
                  className="font-medium text-[#e4002b] underline underline-offset-2 hover:text-[#b90025] dark:text-[#ff536d]"
                >
                  Forgot password?
                </Link>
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
                disabled={isBusy}
                className="flex h-14.5 w-full items-center justify-center gap-3 rounded-full bg-[#e4002b] text-[17px] font-semibold text-white shadow-[0_10px_24px_rgba(228,0,43,0.28)] transition-colors hover:bg-[#c90027] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e4002b]/30 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="size-5.5" strokeWidth={1.8} />
                    Sign In
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              <span className="text-[15px] text-slate-500 dark:text-slate-400">
                OR
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>

            {/* Social */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1fr]">
              <button
                type="button"
                onClick={() => handleSocialSignIn("google")}
                disabled={isBusy}
                className={socialBase}
              >
                {socialLoading === "google" ? (
                  <Loader2 className="size-6 animate-spin" />
                ) : (
                  <FcGoogle className="size-6" />
                )}
                Continue with Google
              </button>

              <button
                type="button"
                onClick={() => handleSocialSignIn("github")}
                disabled={isBusy}
                className={socialBase}
              >
                {socialLoading === "github" ? (
                  <Loader2 className="size-6 animate-spin" />
                ) : (
                  <FaGithub className="size-6" />
                )}
                Continue with GitHub
              </button>
            </div>

            {/* Register */}
            <p className="mt-8 text-center text-[15px] text-slate-600 dark:text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="ml-1 inline-flex items-center gap-2 font-medium text-[#e4002b] underline underline-offset-2 hover:text-[#b90025] dark:text-[#ff536d]"
              >
                Create one
                <ArrowRight className="size-4.5" />
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
