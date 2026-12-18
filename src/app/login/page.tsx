"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================
// Sign In Page
// ============================================

export default function LoginPage() {
  const router = useRouter();

  // State
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Check theme on mount - defer to avoid synchronous setState
  useEffect(() => {
    const handle = () => {
      const html = document.documentElement;
      const theme = html.getAttribute("data-theme");
      if (theme === "dark") {
        setIsDark(true);
      }
    };
    // Wait for next tick to avoid synchronous setState
    setTimeout(handle, 0);
  }, []);

  // Redirect URL defaults to home page
  const redirectTo = "/";

  // Google sign in - redirect to Better Auth OAuth route
  const handleGoogleSignIn = () => {
    setIsLoading(true);
    const url = "/auth/signin/google?" + new URLSearchParams({ redirect: redirectTo });
    window.location.href = url;
  };

  // GitHub sign in - redirect to Better Auth OAuth route
  const handleGitHubSignIn = () => {
    setIsLoading(true);
    const url = "/auth/signin/github?" + new URLSearchParams({ redirect: redirectTo });
    window.location.href = url;
  };

  // Email/password sign in form handler
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const target = e.target as HTMLFormElement;
    const emailInput = target.elements.namedItem("email") as HTMLInputElement;
    const passwordInput = target.elements.namedItem("password") as HTMLInputElement;

    const formData = new FormData();
    formData.append("email", emailInput.value);
    formData.append("password", passwordInput.value);

    try {
      const response = await fetch("/api/auth/signin/email", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (response.ok) {
        router.push(redirectTo || "/");
      } else {
        const data = await response.json();
        setError(data.error || "Invalid email or password");
      }
    } catch (err) {
      setError("Sign in failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 sm:p-8" data-theme={isDark ? "dark" : "light"}>
      <div className="w-full max-w-5xl flex flex-col sm:flex-row gap-8 items-start">

        <div className="flex-1 flex items-center justify-center sm:pr-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-[#e4002b] tracking-tight">
              LifeDrop
            </h1>
            <p className="mt-4 text-lg text-[#6b7280] max-w-sm mx-auto">
              Every drop counts. Save a life today.
            </p>
          </div>
        </div>

        <div className="w-full sm:w-480 bg-card border border-slate-200/20 rounded-lg p-6 sm:p-8 shadow-sm">
          <ThemeToggle />

          <form onSubmit={handleSignIn} className="space-y-4" noValidate>

            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#140a0c]">
                Sign In
              </h2>
              <p className="mt-1 text-sm text-[#6b7280]">
                Log in to your account to access the donor dashboard.
              </p>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#140a0c] mb-1.5">
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@email.com"
                className={cn(
                  "w-full rounded-md border border-slate-200/20 bg-slate-500/5 px-3.5 py-2.5 text-sm placeholder-slate-400 focus:border-[--primary] focus:bg-slate-900/50 transition-colors dark:border-slate-600/50 dark:bg-slate-900/80",
                  "border-red-500/40 bg-red-500/5 text-red-500"
                )}
                value=""
                onChange={(e) => {
                  if (error) {
                    setError(null);
                  }
                }}
              />
              {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#140a0c] mb-1.5">
                Password
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••••••••••"
                className={cn(
                  "w-full rounded-md border border-slate-200/20 bg-slate-500/5 px-3.5 py-2.5 text-sm placeholder-slate-400 focus:border-[--primary] focus:bg-slate-900/50 transition-colors dark:border-slate-600/50 dark:bg-slate-900/80",
                  "border-red-500/40 bg-red-500/5 text-red-500"
                )}
                value=""
                onChange={(e) => {
                  if (error) {
                    setError(null);
                  }
                }}
              />
              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword((prev) => !prev)}
                className={cn(
                  "absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors",
                  "dark:text-slate-500"
                )}
                disabled={isSubmitting}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-4 border-t border-slate-200/20">
              <Button type="submit" disabled={isSubmitting || isLoading} className="flex-1">
                {isSubmitting || isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting || isLoading}
                onClick={() => router.push("/register")}
                className="flex-1"
              >
                Create account
              </Button>
            </div>

            <p className="text-xs text-slate-400 mt-1">
              Forgot <a href="#" className="underline text-[#e4002b]">password?</a>
            </p>
          </form>

          <div className="mt-6 flex items-center gap-2">
            <span className="w-px h-6 bg-slate-300 overflow-hidden rounded-md">
              <span className="block h-full w-px bg-slate-500" />
            </span>
            <span className="text-xs text-slate-500">
              Or continue with
            </span>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleGoogleSignIn}
              disabled={isSubmitting || isLoading}
              className={cn(
                "flex items-center justify-center gap-2.5 rounded-md border-transparent bg-[--primary] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[--primary]/90 focus:outline-none focus:ring-2 focus:ring-[--primary]/50 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
                isSubmitting || isLoading && "opacity-50 pointer-events-none"
              )}
            >
              {isSubmitting || isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              <span>Continue with Google</span>
            </button>

            <button
              onClick={handleGitHubSignIn}
              disabled={isSubmitting || isLoading}
              className={cn(
                "flex items-center justify-center gap-2.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-[#24292e] transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
                isSubmitting || isLoading && "opacity-50 pointer-events-none"
              )}
            >
              {isSubmitting || isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              <span>Continue with GitHub</span>
            </button>
          </div>

          {error && (
            <p className="mt-3 text-sm text-red-600">{error}</p>
          )}
        </div>
      </div>
    </div>
  );
}