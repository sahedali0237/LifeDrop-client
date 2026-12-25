"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  UserPlus,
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

const MIN_PASSWORD_LENGTH = 8;

export default function SignUpPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [socialLoading, setSocialLoading] = useState<
    "google" | "github" | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  const redirectTo = "/";
  const isBusy = isSubmitting || socialLoading !== null;

  const clearError = () => setError(null);

  /* Social sign-up (Better Auth creates the account on first sign-in) */
  const handleSocialSignIn = async (provider: "google" | "github") => {
    setError(null);
    setSocialLoading(provider);
    // Use the proxy API path for the callback URL. The Route Handler proxy
    // at /api/auth/... will forward this to the backend where Better Auth
    // processes the OAuth callback and sets the session cookie.
    const callbackURL = `/api/auth/callback/${provider}`;
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL,
    });
    if (error) {
      setError(error.message ?? "Unable to continue with this provider.");
      setSocialLoading(null);
    }
  };

  /* Email + password sign-up (Better Auth) */
  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all the fields.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the Terms and Privacy Policy to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: redirectTo,
      });

      if (error) {
        setError(error.message ?? "Unable to create your account.");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Unable to create your account. Please try again.");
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

  const eyeBtn =
    "absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 transition-colors hover:text-[#e4002b] dark:text-slate-400";

  const socialBase =
    "flex h-14 items-center justify-center gap-3 rounded-full border border-slate-200 bg-white px-4 text-[15px] font-semibold text-[#140a0c] transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e4002b]/15 disabled:opacity-50 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:hover:bg-white/5";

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
              Join Us,
              <br />
              <span className="text-[#ff2d4d]">Save</span> Lives
            </h1>

            <p className="mt-7 max-w-95 text-[21px] leading-normal text-white/95">
              Create your account to become a donor and help people who need
              blood the most.
            </p>

            <ul className="mt-9 space-y-3.5">
              {[
                { icon: FaDroplet, label: "Become a Donor" },
                { icon: FaHeart, label: "Respond to Requests" },
                { icon: FaUsers, label: "Join the Community" },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-4">
                  <span className="flex size-11.5 items-center justify-rounded-full bg-white/90 text-[#e4002b]">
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
                <DropHeart className="w-15.5 text-[#e4002b]" />
              </div>
              <div>
                <h2 className="text-[44px] font-extrabold leading-none tracking-tight text-[#0f0a14] dark:text-white sm:text-13">
                  Sign Up
                </h2>
                <p className="mt-3 text-[15px] text-slate-500 dark:text-slate-400">
                  Create your account and start saving lives.
                </p>
              </div>
            </div>

            <form onSubmit={handleSignUp} className="space-y-5" noValidate>
              {/* Full name */}
              <div>
                <label htmlFor="name" className={labelBase}>
                  Full name
                </label>
                <div className="relative">
                  <User className={iconBase} strokeWidth={1.6} />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError();
                    }}
                    disabled={isBusy}
                    className={`${inputBase} pl-15 pr-4`}
                  />
                </div>
              </div>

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
                    disabled={isBusy}
                    className={`${inputBase} pl-15 pr-4`}
                  />
                </div>
              </div>

              {/* Password + confirm */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="password" className={labelBase}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock className={iconBase} strokeWidth={1.6} />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Min. 8 characters"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearError();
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
                      className={eyeBtn}
                    >
                      {showPassword ? (
                        <Eye className="size-5.5" strokeWidth={1.6} />
                      ) : (
                        <EyeOff className="size-5.5" strokeWidth={1.6} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className={labelBase}>
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className={iconBase} strokeWidth={1.6} />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Repeat password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearError();
                      }}
                      disabled={isBusy}
                      className={`${inputBase} pl-15 pr-14`}
                    />
                    <button
                      type="button"
                      aria-label={
                        showConfirm ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowConfirm((p) => !p)}
                      className={eyeBtn}
                    >
                      {showConfirm ? (
                        <Eye className="size-5.5" strokeWidth={1.6} />
                      ) : (
                        <EyeOff className="size-5.5" strokeWidth={1.6} />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Terms */}
              <label className="flex cursor-pointer items-start gap-3 text-[15px] text-[#0f0a14] dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    clearError();
                  }}
                  className="mt-0.5 size-5.5 shrink-0 cursor-pointer rounded-md accent-[#e4002b]"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    className="font-medium text-[#e4002b] underline underline-offset-2 hover:text-[#b90025] dark:text-[#ff536d]"
                  >
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    className="font-medium text-[#e4002b] underline underline-offset-2 hover:text-[#b90025] dark:text-[#ff536d]"
                  >
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>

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
                    Creating account...
                  </>
                ) : (
                  <>
                    <UserPlus className="size-5.5" strokeWidth={1.8} />
                    Create Account
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
              <span className="text-[15px] text-slate-500 dark:text-slate-400">
                OR
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
            </div>

            {/* Social */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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