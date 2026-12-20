"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import DonationForm, { DonationFormValues } from "@/components/dashboard/DonationForm";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { user, status } = useCurrentUser();
  const [submitting, setSubmitting] = useState(false);

  const blocked = status === "blocked";

  const handleSubmit = async (values: DonationFormValues) => {
    setSubmitting(true);
    try {
      await api.post("/api/donations", values);
      toast.success("Donation request created");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : null;
      toast.error(message ?? "Request তৈরি করা যায়নি");
      setSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-box border border-base-300 bg-base-100 p-5 sm:p-8">
        <h1 className="section-title">Create donation request</h1>
        <p className="section-sub">Tell donors where and when blood is needed.</p>

        {blocked && (
          <div role="alert" className="alert alert-error mt-6 text-white">
            <span>আপনার account blocked, তাই নতুন request তৈরি করা যাবে না।</span>
          </div>
        )}

        <div className="mt-6">
          <DonationForm
            requesterName={user.name}
            requesterEmail={user.email}
            submitLabel="Request"
            submitting={submitting}
            disabled={blocked}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}