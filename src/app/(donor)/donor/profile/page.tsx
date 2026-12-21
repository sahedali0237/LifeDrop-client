"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  MapPin,
  Calendar,
  Heart,
  Settings,
  Loader2,
  RefreshCw,
  X,
  UserPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function DonorProfilePage() {
  const router = useRouter();

  const { data: session } = useStore(authClient.$store.atoms.session);
  const user = session?.user ?? null;

  useEffect(() => {
    if (!user) {
      router.push("/sign-in");
      router.refresh();
    }
  }, [user, router]);

  if (!user) return null;

  const [name, setName] = useState(user.name || "");
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || "");
  const [district, setDistrict] = useState(user.district || "");
  const [upazila, setUpazila] = useState(user.upazila || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

  const inputBase =
    "h-14 w-full rounded-2xl border border-slate-200 bg-white text-[15px] text-[#140a0c] outline-none transition-all placeholder:text-slate-400 focus:border-[#e4002b] focus:ring-4 focus:ring-[#e4002b]/10 disabled:opacity-60 dark:border-white/10 dark:bg-[#201a21] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#ff405e] dark:focus:ring-[#ff405e]/15";

  const labelBase = "mb-2.5 block text-[16px] font-bold text-[#0f0a14] dark:text-slate-100";

  const iconBase = "pointer-events-none absolute left-5 top-1/2 size-5.5 -translate-y-1/2 text-slate-500";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      setShowSuccess(true);
      setTimeout(() => {
        router.refresh();
      }, 1000);
    } catch (err) {
      setError("Failed to update profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto">
      <h2 className="mb-6 text-2xl font-bold text-[#0f0a14] dark:text-white">
        My Profile
      </h2>

      {showSuccess && (
        <div className="bg-green-100 text-green-800 rounded-xl p-4 mb-6">
          <p className="font-medium">Profile updated successfully!</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Name */}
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
              onChange={(e) => setName(e.target.value)}
              disabled={isSubmitting}
              className={`${inputBase} pl-15 pr-4`}
            />
          </div>
        </div>

        {/* Blood Group */}
        <div>
          <label htmlFor="bloodGroup" className={labelBase}>
            Blood Group
          </label>
          <div className="relative">
            <MapPin className={iconBase} strokeWidth={1.6} />
            <select
              id="bloodGroup"
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              disabled={isSubmitting}
              className={`${inputBase} pl-15 pr-4`}
            >
              <option value="">Select blood group</option>
              {bloodGroups.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* District */}
        <div>
          <label htmlFor="district" className={labelBase}>
            District
          </label>
          <div className="relative">
            <MapPin className={iconBase} strokeWidth={1.6} />
            <input
              id="district"
              name="district"
              type="text"
              placeholder="District"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              disabled={isSubmitting}
              className={`${inputBase} pl-15 pr-4`}
            />
          </div>
        </div>

        {/* Upazila */}
        <div>
          <label htmlFor="upazila" className={labelBase}>
            Upazila
          </label>
          <div className="relative">
            <MapPin className={iconBase} strokeWidth={1.6} />
            <input
              id="upazila"
              name="upazila"
              type="text"
              placeholder="Upazila/Thana"
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              disabled={isSubmitting}
              className={`${inputBase} pl-15 pr-4`}
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-14.5 w-full items-center justify-center gap-3 rounded-full bg-[#e4002b] text-[17px] font-semibold text-white shadow-[0_10px_24px_rgba(228,0,43,0.28)] transition-colors hover:bg-[#c90027] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#e4002b]/30 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              Updating profile...
            </>
          ) : (
            <>
              <UserPlus className="size-5.5" strokeWidth={1.8} />
              Update Profile
            </>
          )}
        </button>
      </form>

      {/* Profile completeness info */}
      <div className="mt-6 p-4 rounded-lg bg-muted/50">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Profile completeness required for full dashboard access. Incomplete profiles
          may be restricted from performing donation/request operations.
        </p>
      </div>
    </div>
  );
}