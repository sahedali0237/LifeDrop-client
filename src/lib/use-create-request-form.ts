"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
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
  contactNumber: string;
}

const getInitialFormData = (): DonationRequestFormData => ({
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "A+",
  donationDate: new Date().toLocaleDateString("en-CA"),
  donationTime: "",
  requestMessage: "",
  contactNumber: "",
});

const REQUIRED_FIELDS: (keyof DonationRequestFormData)[] = [
  "recipientName",
  "recipientDistrict",
  "recipientUpazila",
  "hospitalName",
  "bloodGroup",
  "donationDate",
  "donationTime",
  "contactNumber",
];

// Mirrors the backend's regex so invalid numbers are caught client-side
const CONTACT_NUMBER_PATTERN = /^(?:\+88)?01[3-9][0-9]{8}$/;

export interface UseCreateRequestFormReturn {
  formData: DonationRequestFormData;
  handleChange: (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => void;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  isSubmitting: boolean;
  showSuccess: boolean;
  showError: boolean;
  errorMessage: string;
}

// Pulls the backend's message out of an axios-style error if present
function getErrorMessage(error: unknown): string {
  const fallback = "Something went wrong. Please try again.";

  if (typeof error === "object" && error !== null) {
    const serverMessage = (
      error as { response?: { data?: { message?: unknown } } }
    ).response?.data?.message;

    if (typeof serverMessage === "string" && serverMessage) {
      return serverMessage;
    }
  }

  return error instanceof Error && error.message ? error.message : fallback;
}

export function useCreateRequestForm(): UseCreateRequestFormReturn {
  const router = useRouter();
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [formData, setFormData] =
    useState<DonationRequestFormData>(getInitialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Clear the pending redirect if the component unmounts
  useEffect(() => {
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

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

  const fail = (message: string) => {
    setShowError(true);
    setErrorMessage(message);
    toast.error(message);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting || showSuccess) return;

    // Make sure the user is signed in
    let sessionUser: unknown = null;

    try {
      const result = await authClient.getSession();
      sessionUser = result.error ? null : result.data?.user;
    } catch (error) {
      console.debug("Session fetch failed, prompting sign in", error);
    }

    if (!sessionUser) {
      fail("Please sign in to create a donation request. You must be a registered donor.");
      return;
    }

    // Validate required fields
    const hasMissingField = REQUIRED_FIELDS.some(
      (field) => !formData[field].trim(),
    );

    if (hasMissingField) {
      fail("Please complete all required fields.");
      return;
    }

    // Validate phone number format (matches the backend's regex)
    const contactNumber = formData.contactNumber.trim();
    if (!CONTACT_NUMBER_PATTERN.test(contactNumber)) {
      fail("Please enter a valid phone number. Format: 01XXXXXXXXX or +8801XXXXXXXXX");
      return;
    }

    setIsSubmitting(true);
    setShowError(false);

    try {
      const response = await api.post("/requests", {
        recipientName: formData.recipientName.trim(),
        recipientDistrict: formData.recipientDistrict.trim(),
        recipientUpazila: formData.recipientUpazila.trim(),
        hospitalName: formData.hospitalName.trim(),
        bloodGroup: formData.bloodGroup,
        donationDate: formData.donationDate,
        donationTime: formData.donationTime,
        requestMessage: formData.requestMessage.trim(),
        fullAddress: formData.fullAddress.trim(),
        contactNumber: formData.contactNumber.trim(),
      });

      // axios throws on non-2xx, so only the app-level flag needs checking
      const result = response.data as { success?: boolean; message?: string };

      if (!result?.success) {
        throw new Error(result?.message || "Failed to create donation request.");
      }

      setShowSuccess(true);
      setFormData(getInitialFormData());
      toast.success("Donation request created successfully!");

      redirectTimer.current = setTimeout(() => {
        router.push("/dashboard/my-donation-requests");
      }, 2000);
    } catch (error) {
      fail(getErrorMessage(error));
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