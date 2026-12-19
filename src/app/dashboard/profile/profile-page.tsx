"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Edit, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

interface UserProfile {
  _id?: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: string;
  status: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface FormData {
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

interface ProfilePageProps {
  user?: {
    name?: string;
    email?: string;
    role: string;
  };
}

const inputClass = cn(
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-white",
  "transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50 disabled:opacity-50",
);

const API_BASE = process.env.NEXT_PUBLIC_BETTER_AUTH_URL;

/* ------------------------------------------------------------------ */
/* Data hook                                                           */
/* ------------------------------------------------------------------ */
function useProfileData() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const userId = session?.user?.id;

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // Load profile
  useEffect(() => {
    // Wait until the session has finished resolving
    if (sessionPending) return;

    async function setUnavailable(message: string) {
      setIsLoading(false);
      setError(message);
    }

    if (!userId) {
      void setUnavailable("You are not signed in.");
      return;
    }

    if (!API_BASE) {
      void setUnavailable(
        "NEXT_PUBLIC_BETTER_AUTH_URL is not set. Add it to .env.local and restart the dev server.",
      );
      return;
    }

    const controller = new AbortController();

    async function loadProfile() {
      setIsLoading(true);
      setError(null);

      try {
        const url = `${API_BASE}/api/users/profile`;
        const res = await fetch(url, {
          credentials: "include",
          signal: controller.signal,
        });
        const json = await res.json().catch(() => null);

        // Debug logging - remove once everything works
        console.log("[profile] GET", url, res.status, json);

        if (res.ok && json?.success) {
          setProfile(json.data as UserProfile);
        } else {
          const msg =
            json?.message || `Failed to load profile (status ${res.status})`;
          setError(msg);
          toast.error(msg);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const msg = err instanceof Error ? err.message : "Unknown error";
        setError(msg);
        toast.error(msg);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadProfile();

    return () => controller.abort();
  }, [userId, sessionPending, reloadKey]);

  // Save profile
  const saveProfile = async (updatedData: Partial<UserProfile>) => {
    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(updatedData),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.success) {
        setProfile(json.data as UserProfile);
        setIsEditMode(false);
        toast.success("Profile updated successfully");
      } else {
        toast.error(json?.message || "Failed to update profile");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    profile,
    isLoading,
    error,
    reload,
    isEditMode,
    setIsEditMode,
    isSaving,
    saveProfile,
  };
}

/* ------------------------------------------------------------------ */
/* Completion helper                                                   */
/* ------------------------------------------------------------------ */
const REQUIRED_FIELDS = ["name", "bloodGroup", "district", "upazila"] as const;

function getProfileCompletion(profile: UserProfile | null) {
  if (!profile) {
    return {
      completionPercentage: 0,
      missingFields: [...REQUIRED_FIELDS] as string[],
    };
  }

  const missingFields = REQUIRED_FIELDS.filter((field) => {
    const value = profile[field];
    return !value || !value.toString().trim();
  });

  const completionPercentage = Math.round(
    ((REQUIRED_FIELDS.length - missingFields.length) / REQUIRED_FIELDS.length) *
      100,
  );

  return { completionPercentage, missingFields: missingFields as string[] };
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export function ProfilePage({ user }: ProfilePageProps) {
  const {
    profile,
    isLoading,
    error,
    reload,
    isEditMode,
    setIsEditMode,
    isSaving,
    saveProfile,
  } = useProfileData();

  const [profilePic, setProfilePic] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // IMPORTANT: all hooks must run before any early return
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    bloodGroup: "A+",
    district: "",
    upazila: "",
  });

  const resetForm = () => {
    if (profile) {
      setFormData({
        name: profile.name ?? "",
        email: profile.email ?? "",
        bloodGroup: profile.bloodGroup || "A+",
        district: profile.district ?? "",
        upazila: profile.upazila ?? "",
      });
    }
  };

  const { completionPercentage, missingFields } = getProfileCompletion(profile);
  const isProfileComplete = completionPercentage >= 100;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProfile({
      name: formData.name,
      bloodGroup: formData.bloodGroup,
      district: formData.district,
      upazila: formData.upazila,
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPEG, PNG, or WebP image");
      return;
    }

    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (ev) => {
      setProfilePic(ev.target?.result as string);
    };
    reader.readAsDataURL(file);

    // TODO: upload to ImageBB when the API key is configured, then:
    // saveProfile({ avatar: url });
    toast.info("Avatar selected - upload not connected yet (API key needed)");
  };

  const cancelEdit = () => {
    if (profile) {
      setFormData({
        name: profile.name ?? "",
        email: profile.email ?? "",
        bloodGroup: profile.bloodGroup || "A+",
        district: profile.district ?? "",
        upazila: profile.upazila ?? "",
      });
    }
    setIsEditMode(false);
  };

  /* ---------------- Loading state ---------------- */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
        <div
          className="flex h-[500px] flex-col items-center justify-center"
          role="status"
          aria-live="polite"
        >
          <div className="size-12 animate-spin rounded-full border-4 border-pink-500 border-t-transparent" />
          <p className="mt-4 text-lg text-white">Loading profile...</p>
        </div>
      </div>
    );
  }

  /* ---------------- Error / not found state ---------------- */
  if (error || !profile) {
    return (
      <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
        <div className="flex h-[500px] flex-col items-center justify-center text-center">
          <XCircle className="size-16 text-pink-500" aria-hidden="true" />
          <p className="mt-4 max-w-md text-lg text-white">
            {error ?? "Profile not found"}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-6 rounded-lg bg-pink-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- Main UI ---------------- */
  return (
    <div className="min-h-screen bg-[color:rgb(9,14,25)] p-4 sm:p-6">
      <div className="mx-auto max-w-2xl">
        {/* Profile header with avatar */}
        <div className="mb-8 text-center">
          <div className="flex flex-col items-center gap-3">
            <label
              className={cn(
                "relative cursor-pointer select-none",
                "group inline-flex h-32 w-32 items-center justify-center rounded-full border border-border bg-card",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={profilePic || profile.avatar || "/placeholder-avatar.png"}
                alt={profile.name}
                className="size-32 rounded-full object-cover transition-opacity hover:opacity-90"
                style={{ width: 128, height: 128 }}
              />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="absolute -z-10 h-full w-full cursor-pointer opacity-0"
                onChange={handleAvatarChange}
                ref={avatarInputRef}
              />
              {isEditMode && (
                <Edit
                  className="absolute -right-1 -top-1 size-5 text-pink-400"
                  aria-hidden="true"
                />
              )}
            </label>

            {/* Completion indicator */}
            {isProfileComplete ? (
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle
                  className="size-4 text-green-400"
                  aria-hidden="true"
                />
                <span className="text-green-400">
                  Profile complete ({completionPercentage}%)
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <XCircle className="size-4 text-pink-400" aria-hidden="true" />
                <span className="text-pink-400">
                  Profile {completionPercentage}% complete - add missing info
                </span>
              </div>
            )}
          </div>

          <h2 className="mb-1 mt-3 text-2xl font-semibold text-white">
            {profile.name}
          </h2>
          <p className="text-sm text-muted-foreground/60">
            {profile.role} · blood group {profile.bloodGroup}
          </p>
        </div>

        {/* Edit mode vs display mode */}
        {isEditMode ? (
          <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isSaving}
                    className={inputClass}
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    Email
                  </label>
                  {/* Email is read-only */}
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    readOnly
                    disabled
                    className={inputClass}
                    placeholder="user@life-drop.example.com"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    Blood Group
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    disabled={isSaving}
                    className={inputClass}
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    District
                  </label>
                  <input
                    type="text"
                    name="district"
                    value={formData.district}
                    onChange={handleChange}
                    disabled={isSaving}
                    className={inputClass}
                    placeholder="e.g., Dhaka"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-white/80">
                    Upazila
                  </label>
                  <input
                    type="text"
                    name="upazila"
                    value={formData.upazila}
                    onChange={handleChange}
                    disabled={isSaving}
                    className={inputClass}
                    placeholder="e.g., Dhaka Sadar"
                    required
                  />
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 rounded-lg bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50 disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={cancelEdit}
                  disabled={isSaving}
                  className="flex-1 rounded-lg bg-muted/50 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-pink-500/50 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
            <p className="mb-4 text-sm font-medium text-white/80">
              Personal Information
            </p>
            <dl className="space-y-3">
              <div>
                <dt className="text-xs text-muted-foreground/60">Full Name</dt>
                <dd className="text-lg font-medium text-white">
                  {profile.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground/60">Email</dt>
                <dd className="text-lg font-medium text-white">
                  {profile.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground/60">
                  Blood Group
                </dt>
                <dd className="text-lg font-medium text-white">
                  {profile.bloodGroup || "Not set"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground/60">District</dt>
                <dd className="text-lg font-medium text-white">
                  {profile.district || "Not set"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground/60">Upazila</dt>
                <dd className="text-lg font-medium text-white">
                  {profile.upazila || "Not set"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-border pt-4">
              <button
                onClick={() => setIsEditMode(true)}
                className="w-full rounded-lg bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
              >
                Edit
              </button>
            </div>
          </div>
        )}

        {/* Profile completion section */}
        <div className="mt-8 border-t border-border pt-8">
          <h3 className="mb-3 text-sm font-medium text-white/80">
            Profile Completion
          </h3>
          <div className="rounded-lg bg-muted/30 p-4">
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted/20">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300 ease-out",
                  isProfileComplete ? "bg-pink-500" : "bg-pink-300",
                )}
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground/60">
              {completionPercentage}% complete
            </p>
            {missingFields.length > 0 && (
              <p className="mt-1 text-xs text-pink-400/80">
                Missing: {missingFields.join(", ")}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
