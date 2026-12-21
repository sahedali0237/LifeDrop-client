"use client";

import Link from "next/link";
import { Heart, LayoutDashboard } from "lucide-react";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { useCreateRequestForm } from "@/lib/use-create-request-form";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const labelClass = "mb-2 block text-sm font-medium text-muted-foreground/80";
const fieldClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500/50";

export default function CreateDonationRequestPage() {
  const {
    formData,
    handleChange,
    handleSubmit,
    isSubmitting,
    showSuccess,
    showError,
    errorMessage,
  } = useCreateRequestForm();

  return (
    <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
      <DashboardHeader
        userName="Donor"
        userRole="donor"
        onSignOut={() => Promise.resolve()}
      />

      <div className="p-4 sm:p-6">
        {/* Page Header */}
        <header className="mb-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-pink-400 transition-colors hover:text-pink-300"
            >
              <LayoutDashboard className="size-4" aria-hidden="true" />
              Back to Dashboard
            </Link>

            <h1 className="mb-2 mt-4 text-2xl font-semibold text-foreground">
              Create Donation Request
            </h1>

            <p className="text-muted-foreground/60">
              Help patients in need by requesting blood donations.
            </p>
          </header>

          {/* Success Message */}
          {showSuccess && (
            <div
              role="status"
              className="mb-6 rounded-lg border border-green-500/30 bg-green-600/20 p-6 sm:p-8"
            >
              <Heart className="mb-3 size-6 text-green-400" aria-hidden="true" />
              <p className="text-sm text-green-400">
                Donation request created successfully!
              </p>
              <p className="text-sm text-green-400/70">
                You will be notified when a donor responds.
              </p>
            </div>
          )}

          {/* Error Message */}
          {showError && (
            <div
              role="alert"
              className="mb-6 rounded-lg border border-red-500/30 bg-red-600/20 p-6 sm:p-8"
            >
              <p className="text-sm text-red-400">{errorMessage}</p>
            </div>
          )}

          {/* Donation Request Form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-border bg-card p-6 sm:p-8"
          >
            {/* Recipient Name + District */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="recipientName" className={labelClass}>
                  Recipient Name *
                </label>
                <input
                  id="recipientName"
                  type="text"
                  name="recipientName"
                  value={formData.recipientName}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                  placeholder="Recipient name"
                />
              </div>

              <div>
                <label htmlFor="recipientDistrict" className={labelClass}>
                  Recipient District *
                </label>
                <input
                  id="recipientDistrict"
                  type="text"
                  name="recipientDistrict"
                  value={formData.recipientDistrict}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                  placeholder="e.g., Dhaka"
                />
              </div>
            </div>

            {/* Upazila + Hospital */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="recipientUpazila" className={labelClass}>
                  Recipient Upazila *
                </label>
                <input
                  id="recipientUpazila"
                  type="text"
                  name="recipientUpazila"
                  value={formData.recipientUpazila}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                  placeholder="e.g., Dhaka Sadar"
                />
              </div>

              <div>
                <label htmlFor="hospitalName" className={labelClass}>
                  Hospital Name *
                </label>
                <input
                  id="hospitalName"
                  type="text"
                  name="hospitalName"
                  value={formData.hospitalName}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                  placeholder="e.g., Dhaka Medical College Hospital"
                />
              </div>
            </div>

            {/* Full Address */}
            <div className="mb-6">
              <label htmlFor="fullAddress" className={labelClass}>
                Full Address *
              </label>
              <textarea
                id="fullAddress"
                name="fullAddress"
                rows={2}
                value={formData.fullAddress}
                onChange={handleChange}
                required
                className={`${fieldClass} resize-none`}
                placeholder="Complete hospital address including building, road, etc."
              />
            </div>

            {/* Blood Group + Donation Date */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="bloodGroup" className={labelClass}>
                  Blood Group *
                </label>
                <select
                  id="bloodGroup"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                >
                  {/* Requires the hook's initial bloodGroup to be "" */}
                  <option value="" disabled>
                    Select blood group
                  </option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="donationDate" className={labelClass}>
                  Donation Date *
                </label>
                <input
                  id="donationDate"
                  type="date"
                  name="donationDate"
                  value={formData.donationDate}
                  onChange={handleChange}
                  min={new Date().toLocaleDateString("en-CA")}
                  required
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Donation Time */}
            <div className="mb-6">
              <label htmlFor="donationTime" className={labelClass}>
                Donation Time *
              </label>
              <input
                id="donationTime"
                type="time"
                name="donationTime"
                value={formData.donationTime}
                onChange={handleChange}
                required
                className={fieldClass}
              />
            </div>

            {/* Request Message */}
            <div className="mb-6">
              <label htmlFor="requestMessage" className={labelClass}>
                Request Message
              </label>
              <textarea
                id="requestMessage"
                name="requestMessage"
                rows={3}
                value={formData.requestMessage}
                onChange={handleChange}
                className={`${fieldClass} resize-none`}
                placeholder="Optional message to the donor (e.g., patient name, urgency, special requirements)"
              />
            </div>

            {/* Contact Number */}
            <div className="mb-6">
              <label htmlFor="contactNumber" className={labelClass}>
                Contact Number *
              </label>
              <input
                id="contactNumber"
                type="tel"
                name="contactNumber"
                value={formData.contactNumber}
                onChange={handleChange}
                required
                className={fieldClass}
                placeholder="01XXXXXXXXX"
                pattern="(\+88)?01[3-9][0-9]{8}"
                inputMode="tel"
              />
            </div>

            {/* Submit Button */}
            <div className="border-t border-border pt-6">
              <button
                type="submit"
                disabled={isSubmitting || showSuccess}
                className="w-full rounded-lg bg-pink-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-400/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? "Creating..." : "Create Donation Request"}
              </button>
            </div>
          </form>
        </div>
    </div>
  );
}