"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "better-auth/react";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { User, Heart, Calendar, Hospital, BloodType, MapPin, MessageCircle, LayoutDashboard } from "lucide-react";

interface DonationRequestFormData {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: Date;
  donationTime: string;
  requestMessage: string;
}

interface CreateRequestPageProps {
  user: {
    name?: string;
    email?: string;
    role: string;
  };
}

function useCreateRequestForm() {
  const [{ data: session }, isLoading] = useStore(
    authClient.$store.atoms.session,
  );

  const user = session?.user ?? null;
  const router = useRouter();

  const [formData, setFormData] = useState<DonationRequestFormData>({
    recipientName: "",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    bloodGroup: "A+",
    donationDate: new Date(),
    donationTime: "",
    requestMessage: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Auto-populate requester name/email from authenticated user
  useEffect(() => {
    if (user) {
      // Form requester name/email are read-only and populated from session
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<any>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleDateChange = (date: Date) => {
    setFormData({
      ...formData,
      donationDate: date,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    // Validate required fields
    const requiredFields = [
      "recipientName",
      "recipientDistrict",
      "recipientUpazila",
      "hospitalName",
      "fullAddress",
      "bloodGroup",
      "donationDate",
      "donationTime",
    ];

    const missing = requiredFields.filter(
      (field) => !formData[field as keyof DonationRequestFormData] ||
        (typeof formData[field as keyof DonationRequestFormData] === "string" && formData[field as keyof DonationRequestFormData].trim() === "")
    );

    if (missing.length > 0) {
      setShowError(true);
      setErrorMessage(`Please fill in all required fields: ${missing.join(", ")}`);
      toast.error(`Please fill in all required fields: ${missing.join(", ")}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/dashboard/create-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          ...formData,
          requesterId: user?.id,
          requesterName: user?.name || "",
          requesterEmail: user?.email || "",
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setShowSuccess(true);
          toast.success("Donation request created successfully");
          setTimeout(() => {
            router.push("/dashboard");
          }, 2000);
        } else {
          const error = json?.message || "Failed to create request";
          setShowError(true);
          setErrorMessage(error);
          toast.error(error);
        }
      } else {
        const error = await res.text().then((t) => t || "Failed to create request");
        setShowError(true);
        setErrorMessage(error);
        toast.error(error);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Unknown error";
      setShowError(true);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    setFormData,
    handleChange,
    handleDateChange,
    isSubmitting,
    showSuccess,
    showError,
    errorMessage,
    handleSubmit,
  };
}

export function CreateDonationRequestPage({ user }: CreateRequestPageProps) {
  const {
    formData,
    setFormData,
    handleChange,
    handleDateChange,
    isSubmitting,
    showSuccess,
    showError,
    errorMessage,
    handleSubmit,
  } = useCreateRequestForm();

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">

        {/* Page Header */}
        <header className="mb-6">
          <nav className="flex items-center gap-2 text-pink-400 hover:text-pink-300 transition-colors">
            <LayoutDashboard className="size-4" aria-hidden="true" />
            <a href="/dashboard" className="hover:text-pink-300 transition-colors">
              Back to Dashboard
            </a>
          </nav>
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            Create Donation Request
          </h1>
          <p className="text-muted-foreground/60">
            Help patients in need by requesting blood donations
          </p>
        </header>

        {/* Show success message */}
        {showSuccess && (
          <div className="bg-green-600/20 rounded-lg p-6 sm:p-8 mb-6 border border-green-500/30">
            <Heart className="size-6 text-green-400 mb-3" aria-hidden="true" />
            <p className="text-green-400 text-sm">Donation request created successfully!</p>
            <p className="text-green-400/70 text-sm">You will be notified when a donor responds</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-card rounded-lg border border-border p-6 sm:p-8">
          {/* Requester info - read-only */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Requester Name
              </label>
              <input
                type="text"
                value={user?.name || ""}
                readOnly
                className={cn(
                  "w-full rounded-lg border border-border bg-card/50 px-3 py-2.5 text-sm text-foreground disable-pointer-events",
                )}
                placeholder={user?.name || ""}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Requester Email
              </label>
              <input
                type="email"
                value={user?.email || ""}
                readOnly
                className={cn(
                  "w-full rounded-lg border border-border bg-card/50 px-3 py-2.5 text-sm text-foreground disable-pointer-events",
                )}
                placeholder={user?.email || ""}
              />
            </div>
          </div>

          {/* Recipient Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Recipient Name
              </label>
              <input
                type="text"
                name="recipientName"
                value={formData.recipientName}
                onChange={handleChange}
                required
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                  )}
                placeholder="Recipient name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Recipient District
              </label>
              <input
                type="text"
                name="recipientDistrict"
                value={formData.recipientDistrict}
                onChange={handleChange}
                required
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                  )}
                placeholder="e.g., Dhaka"
                required
              />
            </div>
          </div>

          <div className="sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Recipient Upazila
              </label>
              <input
                type="text"
                name="recipientUpazila"
                value={formData.recipientUpazila}
                onChange={handleChange}
                required
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                  )}
                placeholder="e.g., Dhaka Sadar"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Hospital Name
              </label>
              <input
                type="text"
                name="hospitalName"
                value={formData.hospitalName}
                onChange={handleChange}
                required
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                  )}
                placeholder="e.g., Dhaka Medical College Hospital"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
              Full Address
            </label>
            <textarea
              name="fullAddress"
              rows={2}
              value={formData.fullAddress}
              onChange={handleChange}
              required
              className={cn(
                "w-full rounded-lg border border-border bg-background resize-none px-3 py-2 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                )}
              placeholder="Complete hospital address including building, road, etc."
              required
            />
          </div>

          {/* Blood Group and Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Blood Group
              </label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                required
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                  )}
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
            <div>
              <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
                Donation Date
              </label>
              <input
                type="date"
                name="donationDate"
                value={formData.donationDate.toISOString().split('T')[0]}
                onChange={(e) => handleChange(e)}
                required
                className={cn(
                  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                  )}
                required
              />
            </div>
          </div>

          {/* Donation Time */}
          <div>
            <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
              Donation Time
            </label>
            <input
              type="time"
              name="donationTime"
              value={formData.donationTime}
              onChange={handleChange}
              required
              className={cn(
                "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                )}
              placeholder="e.g., 14:30"
              required
            />
          </div>

          {/* Request Message */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-muted-foreground/80 mb-2">
              Request Message
            </label>
            <textarea
              name="requestMessage"
              rows={3}
              value={formData.requestMessage}
              onChange={handleChange}
              className={cn(
                "w-full rounded-lg border border-border bg-background resize-none px-3 py-2 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50",
                )}
              placeholder="Optional message to the donor (e.g., patient name, urgency, special requirements)"
            />
          </div>

          {/* Submit button */}
          <div className="pt-6 border-t border-border">
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "w-full rounded-lg bg-pink-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50 dark:text-pink-400 disabled:opacity-50/50",
                )}
            >
              {isSubmitting ? "Creating..." : "Create Donation Request"}
            </button>
          </div>

          {/* Error/Success messages */}
          {showError && (
            <div className="mt-4 bg-red-600/20 rounded-lg p-3 sm:p-4 border border-red-500/30">
              <p className="text-red-400 text-sm">{errorMessage}</p>
            </div>
          )}

          {showSuccess && (
            <div className="mt-4 bg-green-600/20 rounded-lg p-3 sm:p-4 border border-green-500/30">
              <p className="text-green-400 text-sm">Request submitted successfully!</p>
            </div>
          )}
        </form>

      </div>
    </div>
  );
}