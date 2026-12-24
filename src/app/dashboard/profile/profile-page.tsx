"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  type ElementType,
} from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Upload,
  Link2,
  Save,
  UserRound,
  Mail,
  MapPin,
  Droplets,
  CheckCircle2,
  XCircle,
  Loader2,
  HeartPulse,
  ImagePlus,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { api } from "@/lib/api/client";
import { getFriendlyErrorMessage } from "@/lib/api/error";
import { dispatchProfileUpdated } from "@/components/dashboard/ProfileCompletionAlert";
import { cn } from "@/lib/utils";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import Image from "next/image";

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

interface ProfileFormData {
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

interface ProfilePageProps {
  user?: { name?: string; email?: string; role: string };
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const REQUIRED_FIELDS = ["name", "bloodGroup", "district", "upazila"] as const;

const FIELD_LABELS: Record<(typeof REQUIRED_FIELDS)[number], string> = {
  name: "Full name",
  bloodGroup: "Blood group",
  district: "District",
  upazila: "Upazila",
};

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const inputClass =
  "h-11 w-full min-w-0 rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 disabled:opacity-60";

const cardClass =
  "min-w-0 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6";

function getProfileCompletion(profile: UserProfile | null) {
  const missingFields = REQUIRED_FIELDS.filter(
    (field) => !String(profile?.[field] ?? "").trim(),
  );

  return {
    completionPercentage: Math.round(
      ((REQUIRED_FIELDS.length - missingFields.length) /
        REQUIRED_FIELDS.length) *
        100,
    ),
    missingFields,
  };
}

function useProfileData(userId: string | undefined, sessionPending: boolean) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    if (sessionPending) return;

    if (!userId) {
      queueMicrotask(() => {
        setProfile(null);
        setLoadError(null);
        setIsLoading(false);
      });
      return;
    }

    const controller = new AbortController();

    const fetchProfile = async () => {
      setIsLoading(true);
      setLoadError(null);
      setProfile(null);

      try {
        const response = await api.get<ApiResponse<UserProfile>>(
          "/users/profile",
          { signal: controller.signal },
        );
        if (controller.signal.aborted) return;

        if (response.data?.success && response.data.data) {
          setProfile(response.data.data);
        } else {
          setLoadError(response.data?.message || "Failed to load profile.");
        }
      } catch (error) {
        if (!controller.signal.aborted) setLoadError(getFriendlyErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void fetchProfile();

    return () => controller.abort();
  }, [userId, sessionPending, reloadKey]);

  const saveProfile = async (
    updatedData: Partial<UserProfile>,
  ): Promise<boolean> => {
    setIsSaving(true);

    try {
      const response = await api.put<ApiResponse<UserProfile>>(
        "/users/profile",
        updatedData,
      );

      if (response.data?.success && response.data.data) {
        setProfile(response.data.data);
        dispatchProfileUpdated();

        // Keep the Better Auth session (and therefore the navbar avatar) in sync
        // with the avatar saved to the profile. Runs client-side only and is
        // non-fatal: if it fails the profile was still saved and the avatar
        // syncs on the next session refresh / page reload.
        if (updatedData.avatar !== undefined) {
          try {
            await authClient.updateUser({ image: updatedData.avatar });
          } catch (error) {
            console.debug("Failed to sync avatar to auth session:", error);
          }
        }

        toast.success("Profile updated successfully!");
        return true;
      }

      toast.error(response.data?.message || "Failed to update profile.");
      return false;
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error));
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { profile, isLoading, loadError, reload, isSaving, saveProfile };
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
        <Icon className="size-5" />
      </div>
      <div>
        <h3 className="text-base font-bold text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function FormField({
  label,
  htmlFor,
  icon: Icon,
  required,
  children,
}: {
  label: string;
  htmlFor: string;
  icon: ElementType;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-sm font-medium text-foreground"
      >
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
    </div>
  );
}

export function ProfilePage({ user }: ProfilePageProps) {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();

  const sessionUser = session?.user as SessionUser | undefined;
  const userRole = sessionUser?.role || (user?.role as Role | undefined);

  const { profile, isLoading, loadError, reload, isSaving, saveProfile } =
    useProfileData(sessionUser?.id, sessionPending);

  const [draft, setDraft] = useState<{
    profile: UserProfile | null;
    formData: ProfileFormData;
    avatarUrl: string;
    imageUrlInput: string;
  }>({
    profile: null,
    formData: {
      name: "",
      email: "",
      bloodGroup: "",
      district: "",
      upazila: "",
    },
    avatarUrl: "",
    imageUrlInput: "",
  });
  const [brokenUrl, setBrokenUrl] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getDraftForProfile = (previous: typeof draft) => {
    if (previous.profile === profile) return previous;

    return {
      profile,
      formData: {
        name: profile?.name || "",
        email: profile?.email || "",
        bloodGroup: profile?.bloodGroup || "",
        district: profile?.district || "",
        upazila: profile?.upazila || "",
      },
      avatarUrl: profile?.avatar || "",
      imageUrlInput: profile?.avatar || "",
    };
  };

  const currentDraft = getDraftForProfile(draft);
  const formData = currentDraft.formData;
  const avatarUrl = currentDraft.avatarUrl;
  const imageUrlInput = currentDraft.imageUrlInput;

  const setFormData = (
    update: ProfileFormData | ((previous: ProfileFormData) => ProfileFormData),
  ) => {
    setDraft((previous) => {
      const current = getDraftForProfile(previous);
      return {
        ...current,
        formData:
          typeof update === "function" ? update(current.formData) : update,
      };
    });
  };

  const setAvatarUrl = (url: string) => {
    setDraft((previous) => ({
      ...getDraftForProfile(previous),
      avatarUrl: url,
    }));
  };

  const setImageUrlInput = (url: string) => {
    setDraft((previous) => ({
      ...getDraftForProfile(previous),
      imageUrlInput: url,
    }));
  };

  const showAvatar = Boolean(avatarUrl) && avatarUrl !== brokenUrl;
  const isBusy = isUploading || isSaving;

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed.");
      input.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image size must not exceed 2MB.");
      input.value = "";
      return;
    }

    const uploadData = new FormData();
    uploadData.append("file", file);
    setIsUploading(true);

    try {
      const response = await api.post<ApiResponse<{ url: string }>>(
        "/imagebb/upload",
        uploadData,
        { timeout: 30000 },
      );
      const uploadedUrl = response.data?.data?.url;

      if (!response.data?.success || !uploadedUrl) {
        throw new Error(response.data?.message || "Image upload failed.");
      }

      setBrokenUrl("");
      setAvatarUrl(uploadedUrl);
      setImageUrlInput(uploadedUrl);
      toast.success("Photo uploaded! Save changes to apply it.");
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error));
    } finally {
      setIsUploading(false);
      input.value = "";
    }
  };

  const handleImageUrlSubmit = async () => {
    const url = imageUrlInput.trim();

    if (!url) {
      toast.error("Please enter an image URL.");
      return;
    }

    try {
      if (!["http:", "https:"].includes(new URL(url).protocol)) {
        throw new Error("Invalid protocol");
      }
    } catch {
      toast.error("Please enter a valid image URL.");
      return;
    }

    const loads = await new Promise<boolean>((resolve) => {
      const image = new window.Image();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });

    if (!loads) {
      toast.error("That link does not load an image.");
      return;
    }

    setBrokenUrl("");
    setAvatarUrl(url);
    setShowUrlInput(false);
    toast.success("Image URL selected. Save changes to apply it.");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    if (!formData.bloodGroup) {
      toast.error("Please select your blood group.");
      return;
    }

    if (!formData.district.trim() || !formData.upazila.trim()) {
      toast.error("Please complete your location information.");
      return;
    }

    const success = await saveProfile({
      name: formData.name.trim(),
      bloodGroup: formData.bloodGroup,
      district: formData.district.trim(),
      upazila: formData.upazila.trim(),
      avatar: avatarUrl,
    });

    if (success) setShowUrlInput(false);
  };

  const handleSignOut = async () => {
    try {
      await authClient.signOut();
      router.push("/");
    } catch (error) {
      toast.error(getFriendlyErrorMessage(error));
    }
  };

  const displayName =
    profile?.name || sessionUser?.name || user?.name || "User";
  const displayEmail =
    profile?.email || sessionUser?.email || user?.email || "";
  const displayRole = profile?.role || userRole || "donor";
  const initial = displayName.trim().charAt(0).toUpperCase() || "?";

  const { completionPercentage, missingFields } = getProfileCompletion(profile);
  const isProfileComplete = completionPercentage === 100;

  const shell = (content: ReactNode) => (
    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
      <DashboardHeader
        userName={displayName}
        userRole={userRole}
        onSignOut={handleSignOut}
      />
      <main className="w-full py-5 sm:py-7">
        <div className="mx-auto w-full max-w-6xl">{content}</div>
      </main>
    </div>
  );

  if (sessionPending || isLoading) {
    return shell(
      <div
        className="flex min-h-[400px] items-center justify-center"
        role="status"
      >
        <Loader2 className="size-9 animate-spin text-rose-500" />
        <span className="sr-only">Loading profile...</span>
      </div>,
    );
  }

  if (!sessionUser) {
    return shell(
      <div className="flex min-h-[350px] flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
        <UserRound className="size-10 text-muted-foreground" />
        <h2 className="text-lg font-bold text-foreground">
          Sign in to view your profile
        </h2>
        <p className="text-sm text-muted-foreground">
          Your profile information will appear here after signing in.
        </p>
      </div>,
    );
  }

  if (loadError || !profile) {
    return shell(
      <div className="flex min-h-[350px] flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card p-8 text-center">
        <XCircle className="size-10 text-rose-500" />
        <p className="text-sm text-foreground">
          {loadError || "Profile not found."}
        </p>
        <button
          type="button"
          onClick={reload}
          className="rounded-xl bg-rose-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
        >
          Try again
        </button>
      </div>,
    );
  }

  return shell(
    <div className="space-y-6 sm:space-y-7">
      <section className="relative isolate min-h-[190px] overflow-hidden rounded-2xl bg-gradient-to-r from-rose-700 via-rose-600 to-red-500 px-6 py-8 shadow-lg shadow-rose-900/10 sm:px-9">
        <div className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full border-[35px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -right-4 -bottom-32 size-64 rounded-full bg-white/[0.06]" />
        <div className="pointer-events-none absolute right-24 top-7 hidden opacity-20 sm:block">
          <HeartPulse className="size-36 text-white" strokeWidth={1} />
        </div>
        <div className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 opacity-20">
          <Droplets className="size-32 text-white sm:size-40" strokeWidth={1} />
        </div>

        <div className="relative z-10 flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <div className="relative shrink-0">
            <div className="flex size-28 items-center justify-center overflow-hidden rounded-full border-[4px] border-white/90 bg-white/20 text-4xl font-bold text-white shadow-lg sm:size-32">
              {showAvatar ? (
                <Image
                  src={avatarUrl}
                  alt={displayName}
                  onError={() => setBrokenUrl(avatarUrl)}
                  className="size-full object-cover"
                  width={128}
                  height={128}
                />
              ) : (
                initial
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              aria-label="Change profile photo"
              className="absolute bottom-0 right-0 flex size-10 items-center justify-center rounded-full border-[3px] border-rose-600 bg-white text-rose-600 shadow-md transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
            </button>
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {displayName}
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold capitalize text-white backdrop-blur-sm">
                <Droplets className="size-3.5" />
                {displayRole}
              </span>
            </div>
            <p className="flex items-center justify-center gap-2 text-sm text-white/90 sm:justify-start">
              <Mail className="size-4 shrink-0" />
              <span className="truncate">{displayEmail}</span>
            </p>
            <p className="mt-3 flex items-center justify-center gap-2 text-sm text-white/85 sm:justify-start">
              <HeartPulse className="size-4" />
              Together we can save lives.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </section>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[0.85fr_1.35fr]">
          <section className={cardClass}>
            <SectionHeading
              icon={ImagePlus}
              title="Profile Photo"
              description="Upload a new profile picture"
            />

            <div className="relative mx-auto mt-6 flex h-[190px] w-full max-w-[240px] items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted/50">
              {showAvatar ? (
                <Image
                  src={avatarUrl}
                  alt="Profile preview"
                  onError={() => setBrokenUrl(avatarUrl)}
                  className="size-full object-cover"
                  width={128}
                  height={128}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <UserRound className="size-14 opacity-40" />
                  <span className="text-sm">No profile photo</span>
                </div>
              )}

              {isUploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white">
                  <Loader2 className="size-8 animate-spin" />
                  <span className="text-xs font-medium">
                    Uploading photo...
                  </span>
                </div>
              )}

              {showAvatar && (
                <span className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-rose-600 shadow">
                  <CheckCircle2 className="size-4" />
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isBusy}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              >
                <Upload className="size-4" />
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput((value) => !value)}
                disabled={isBusy}
                className={cn(
                  "flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-3 text-sm font-medium text-foreground transition hover:border-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10",
                  showUrlInput &&
                    "border-rose-500 text-rose-600 dark:text-rose-400",
                )}
              >
                <Link2 className="size-4" />
                Image URL
              </button>
            </div>

            {showUrlInput && (
              <div className="mt-4 space-y-2">
                <input
                  type="url"
                  aria-label="Image URL"
                  value={imageUrlInput}
                  onChange={(event) => setImageUrlInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void handleImageUrlSubmit();
                    }
                  }}
                  placeholder="https://example.com/photo.jpg"
                  className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                />
                <button
                  type="button"
                  onClick={handleImageUrlSubmit}
                  className="w-full rounded-xl border border-rose-200 bg-rose-50 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                >
                  Apply Image URL
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              className="mt-5 flex min-h-[105px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/20 px-4 py-4 text-center transition hover:border-rose-400 hover:bg-rose-50/50 disabled:opacity-50 dark:hover:bg-rose-500/5"
            >
              <Upload className="size-6 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                Click to choose a photo
              </span>
              <span className="text-xs text-muted-foreground">
                JPG, PNG, WEBP · Maximum 2MB
              </span>
            </button>

            <p className="mt-3 text-center text-xs text-muted-foreground">
              Your photo will be updated when you save your changes.
            </p>
          </section>

          <section className={cardClass}>
            <SectionHeading
              icon={UserRound}
              title="Personal Information"
              description="Update your personal details"
            />

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField
                htmlFor="name"
                label="Full Name"
                required
                icon={UserRound}
              >
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Enter your full name"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </FormField>

              <FormField htmlFor="email" label="Email Address" icon={Mail}>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  readOnly
                  disabled
                  className={cn(
                    inputClass,
                    "cursor-not-allowed bg-muted/60 text-muted-foreground",
                  )}
                />
              </FormField>

              <FormField
                htmlFor="bloodGroup"
                label="Blood Group"
                required
                icon={Droplets}
              >
                <select
                  id="bloodGroup"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  disabled={isSaving}
                  required
                  className={cn(
                    inputClass,
                    "cursor-pointer appearance-none pr-10",
                  )}
                >
                  <option value="" disabled>
                    Select blood group
                  </option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </FormField>

              <FormField
                htmlFor="district"
                label="District"
                required
                icon={MapPin}
              >
                <input
                  id="district"
                  type="text"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Enter your district"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </FormField>

              <FormField
                htmlFor="upazila"
                label="Upazila"
                required
                icon={MapPin}
              >
                <input
                  id="upazila"
                  type="text"
                  name="upazila"
                  value={formData.upazila}
                  onChange={handleChange}
                  disabled={isSaving}
                  placeholder="Enter your upazila"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </FormField>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 text-sm font-bold text-white shadow-md shadow-rose-600/15 transition-all hover:-translate-y-0.5 hover:from-rose-700 hover:to-red-700 focus:outline-none focus:ring-4 focus:ring-rose-500/20 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Changes
                </>
              )}
            </button>
          </section>
        </div>
      </form>

      <section className={cardClass}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <HeartPulse className="size-5 text-rose-500" />
              <h3 className="text-base font-bold text-foreground">
                Profile Completion
              </h3>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Complete your information to help people find you.
            </p>
          </div>
          <span
            className={cn(
              "w-fit rounded-full px-3 py-1 text-sm font-bold",
              isProfileComplete
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
            )}
          >
            {completionPercentage}% Complete
          </span>
        </div>

        <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-700",
              isProfileComplete
                ? "bg-emerald-500"
                : "bg-gradient-to-r from-rose-500 to-red-500",
            )}
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        {isProfileComplete ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-4" />
            Your profile is complete. Thank you!
          </p>
        ) : (
          <p className="mt-3 text-xs text-muted-foreground">
            Missing information:{" "}
            {missingFields.map((field) => FIELD_LABELS[field]).join(", ")}
          </p>
        )}
      </section>
    </div>,
  );
}
