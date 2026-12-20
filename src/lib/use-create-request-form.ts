"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import Heart from "lucide-react";
import { api } from "@/lib/api/client";

interface DonationRequestFormData {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

const initialFormData: DonationRequestFormData = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "A+",
  donationDate: new Date().toLocaleDateString("en-CA"),
  donationTime: "",
  requestMessage: "",
};

export interface UseCreateRequestFormReturn {
  formData: DonationRequestFormData;
  handleChange: (e: React.ChangeEvent) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isSubmitting: boolean;
  showSuccess: boolean;
  showError: boolean;
  errorMessage: string;
}

function useCreateRequestForm(): UseCreateRequestFormReturn {
  const router = useRouter();

  const [formData, setFormData] = useState<DonationRequestFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setShowError(false);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    // Check if user is authenticated via JWT
    let sessionData;
    let sessionError: Error | null = null;

    try {
      const result = await authClient.getSession();
      sessionData = result.data;
      sessionError = result.error ?? null;
    } catch (error) {
      // Handle session-fetch failures gracefully - don't throw unhandled promise rejection
      console.debug('API client: session fetch failed, prompting sign in', error);
      sessionError = error instanceof Error ? error : new Error("Failed to fetch session");
    }

    if (sessionError || !sessionData?.user) {
      setShowError(true);
      setErrorMessage(
        "Please sign in to create a donation request. You must be a registered donor.",
      );
      toast.error("Please sign in to create a donation request.");
      return;
    }

    // Validate required fields
    const requiredFields: (keyof DonationRequestFormData)[] = [
      "recipientName",
      "recipientDistrict",
      "recipientUpazila",
      "hospitalName",
      "bloodGroup",
      "donationDate",
      "donationTime",
    ];

    const missingFields = requiredFields.filter((field) => {
      const value = formData[field];
      return typeof value !== "string" || !value.trim();
    });

    if (missingFields.length > 0) {
      const message = "Please complete all required fields.";
      setShowError(true);
      setErrorMessage(message);
      toast.error(message);
      return;
    }

    setIsSubmitting(true);
    setShowError(false);

    try {
      const response = await api.post(`/requests`, {
        recipientName: formData.recipientName,
        recipientDistrict: formData.recipientDistrict,
        recipientUpazila: formData.recipientUpazila,
        hospitalName: formData.hospitalName,
        bloodGroup: formData.bloodGroup,
        donationDate: formData.donationDate,
        donationTime: formData.donationTime,
        requestMessage: formData.requestMessage,
        fullAddress: formData.fullAddress,
      });

      const result = response.data;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Failed to create donation request.",
        );
      }

      setShowSuccess(true);
      toast.success("Donation request created successfully!");

      setTimeout(() => {
        router.push("/donor/requests");
        router.refresh();
      }, 2000);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setShowError(true);
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    handleChange,
    handleSubmit,
    isSubmitting,
    showSuccess,
    showError,
    errorMessage,
  };
}

export { useCreateRequestForm, UseCreateRequestFormReturn };