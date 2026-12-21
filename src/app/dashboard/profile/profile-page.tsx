"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { Edit, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { dispatchProfileUpdated } from "@/components/dashboard/ProfileCompletionAlert";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/layout/DashboardHeader";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type Role = "donor" | "volunteer" | "admin";

interface SessionUser {
  id?: string;
  name?: string;
  email?: string;
  role?: Role;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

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
  createdAt?: string;
  updatedAt?: string;
}

// Renamed from `FormData`, which shadowed the browser's global FormData
interface ProfileFormData {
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

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const REQUIRED_FIELDS = ["name", "bloodGroup", "district", "upazila"] as const;
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string } | undefined;
    return data?.message ?? err.message;
  }
  if (err instanceof Error) return err.message;
  return "Unknown error";
}

function profileToForm(profile: UserProfile): ProfileFormData {
  return {
    name: profile.name ?? "",
    email: profile.email ?? "",
    bloodGroup: profile.bloodGroup || "A+",
    district: profile.district ?? "",
    upazila: profile.upazila ?? "",
  };
}

function getProfileCompletion(profile: UserProfile | null) {
  if (!profile) {
    return {
      completionPercentage: 0,
      missingFields: [...REQUIRED_FIELDS] as string[],
    };
  }

  const missingFields: string[] = REQUIRED_FIELDS.filter((field) => {
    const value = profile[field];
    return !value || !value.toString().trim();
  });

  const completionPercentage = Math.round(
    ((REQUIRED_FIELDS.length - missingFields.length) / REQUIRED_FIELDS.length) *
      100,
  );

  return { completionPercentage, missingFields };
}

/* ------------------------------------------------------------------ */
/* Data hook                                                           */
/* ------------------------------------------------------------------ */

function useProfileData(userId: string | undefined, sessionPending: boolean) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    if (sessionPending) return;

    if (!userId) return;

    const controller = new AbortController();

    async function fetchProfile() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const res = await api.get<ApiResponse<UserProfile>>("/users/profile", {
          signal: controller.signal,
        });
        const json = res.data;

        if (json?.success && json.data) {
          setProfile(json.data);
        } else {
          setLoadError(json?.message || "Failed to load profile");
        }
      } catch (err) {
        if (axios.isCancel(err)) return;
        setLoadError(getErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchProfile();

    return () => controller.abort();
  }, [userId, sessionPending, reloadKey]);

  // Returns true when the save worked so the caller can close edit mode
  const saveProfile = async (
    updatedData: Partial<UserProfile>,
  ): Promise<boolean> => {
    setIsSaving(true);
    try {
      const res = await api.put<ApiResponse<UserProfile>>(
        "/users/profile",
        updatedData,
      );
      const json = res.data;

      if (json?.success && json.data) {
        setProfile(json.data);
        // Notify any mounted ProfileCompletionAlert to re-fetch so
        // completion refreshes without logout/login or a page refresh.
        dispatchProfileUpdated();
        toast.success("Profile updated");
        return true;
      }

      toast.error(json?.message || "Failed to update profile");
      return false;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { profile, isLoading, loadError, reload, isSaving, saveProfile };
}

/* ------------------------------------------------------------------ */
/* Small UI pieces                                                     */
/* ------------------------------------------------------------------ */

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-sm font-medium text-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-medium text-foreground">{value}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function ProfilePage({ user }: ProfilePageProps) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  // better-auth's default session type has no `role`; cast to our shape
  const sessionUser = session?.user as SessionUser | undefined;
  const userRole = sessionUser?.role ?? (user?.role as Role | undefined);

  const { profile, isLoading, loadError, reload, isSaving, saveProfile } =
    useProfileData(sessionUser?.id, sessionPending);

  const [isEditMode, setIsEditMode] = useState(false);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<ProfileFormData>({
    name: "",
    email: "",
    bloodGroup: "A+",
    district: "",
    upazila: "",
  });

  const inputClass = cn(
    "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground",
    "transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50 disabled:opacity-50",
  );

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
    const ok = await saveProfile({
      name: formData.name,
      bloodGroup: formData.bloodGroup,
      district: formData.district,
      upazila: formData.upazila,
    });
    if (ok) setIsEditMode(false);
  };

  const cancelEdit = () => {
    if (profile) setFormData(profileToForm(profile));
    setIsEditMode(false);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please upload a JPEG, PNG, or WebP image");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    // Local preview only
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === "string") {
        setProfilePic(ev.target.result);
      }
    };
    reader.readAsDataURL(file);

    // TODO: upload to ImageBB when the API key is configured, then:
    // saveProfile({ avatar: url });
    toast.info("Avatar selected - upload not connected yet (API key needed)");
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
  };

  /* Sidebar + header stay visible in every state */
  const shell = (content: ReactNode) => (
    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
      <DashboardHeader
        userName={sessionUser?.name ?? profile?.name ?? ""}
        userRole={userRole}
        onSignOut={handleSignOut}
      />
      <div className="p-4 sm:p-6">
        <div className="mx-auto max-w-2xl">{content}</div>
      </div>
    </div>
  );

  /* ---------------- Early states ---------------- */

  if (sessionPending || isLoading) {
    return shell(
      <div
        className="flex items-center justify-center py-24"
        role="status"
        aria-live="polite"
      >
        <div className="size-8 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
        <span className="sr-only">Loading profile</span>
      </div>,
    );
  }

  if (!sessionUser) {
    return shell(
      <p className="py-24 text-center text-muted-foreground">
        Sign in to view your profile.
      </p>,
    );
  }

  if (loadError || !profile) {
    return shell(
      <div className="flex flex-col items-center gap-4 py-24 text-center">
        <XCircle className="size-10 text-pink-600" aria-hidden="true" />
        <p className="text-foreground">{loadError ?? "Profile not found"}</p>
        <button
          type="button"
          onClick={reload}
          className="rounded-lg bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
        >
          Try again
        </button>
      </div>,
    );
  }

  /* ---------------- Main UI ---------------- */

  const avatarSrc = profilePic ?? profile.avatar;
  const initial = profile.name.trim().charAt(0).toUpperCase() || "?";

  return shell(
    <>
      {/* Avatar + summary */}
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <label className="group relative inline-flex size-32 cursor-pointer select-none items-center justify-center rounded-full border border-border bg-card">
          {avatarSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarSrc}
              alt={profile.name}
              className="size-32 rounded-full object-cover transition-opacity group-hover:opacity-90"
            />
          ) : (
            <span
              className="text-4xl font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              {initial}
            </span>
          )}
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={handleAvatarChange}
            aria-label="Change profile picture"
          />
          {isEditMode && (
            <Edit
              className="absolute -right-1 -top-1 size-5 text-pink-600 dark:text-pink-400"
              aria-hidden="true"
            />
          )}
        </label>

        {isProfileComplete ? (
          <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
            <CheckCircle className="size-4" aria-hidden="true" />
            <span>Profile complete ({completionPercentage}%)</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-pink-600 dark:text-pink-400">
            <XCircle className="size-4" aria-hidden="true" />
            <span>
              Profile {completionPercentage}% complete - add missing info
            </span>
          </div>
        )}

        <h2 className="mt-1 text-2xl font-semibold text-foreground">
          {profile.name}
        </h2>
        <p className="text-sm text-muted-foreground">
          {profile.role} · blood group {profile.bloodGroup || "not set"}
        </p>
      </div>

      {/* Edit form or read-only details */}
      {isEditMode ? (
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Name">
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
              </Field>

              <Field label="Email">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  readOnly
                  disabled
                  className={inputClass}
                />
              </Field>

              <Field label="Blood Group" className="sm:col-span-2">
                <select
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  disabled={isSaving}
                  className={inputClass}
                >
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="District" className="sm:col-span-2">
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
              </Field>

              <Field label="Upazila" className="sm:col-span-2">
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
              </Field>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 rounded-lg bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50 disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                disabled={isSaving}
                className="flex-1 rounded-lg bg-muted px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent focus:outline-none focus:ring-2 focus:ring-pink-500/50 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <p className="mb-4 text-sm font-medium text-foreground">
            Personal information
          </p>
          <dl className="space-y-3">
            <InfoRow label="Full name" value={profile.name} />
            <InfoRow label="Email" value={profile.email} />
            <InfoRow
              label="Blood group"
              value={profile.bloodGroup || "Not set"}
            />
            <InfoRow label="District" value={profile.district || "Not set"} />
            <InfoRow label="Upazila" value={profile.upazila || "Not set"} />
          </dl>

          <div className="mt-6 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setIsEditMode(true)}
              className="w-full rounded-lg bg-pink-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50"
            >
              Edit profile
            </button>
          </div>
        </div>
      )}

      {/* Profile completion */}
      <div className="mt-8 border-t border-border pt-8">
        <h3 className="mb-3 text-sm font-medium text-foreground">
          Profile completion
        </h3>
        <div className="rounded-lg bg-muted/50 p-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300 ease-out",
                isProfileComplete ? "bg-green-500" : "bg-pink-500",
              )}
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {completionPercentage}% complete
          </p>
          {missingFields.length > 0 && (
            <p className="mt-1 text-xs text-pink-600 dark:text-pink-400">
              Missing: {missingFields.join(", ")}
            </p>
          )}
        </div>
      </div>
    </>,
  );
}
