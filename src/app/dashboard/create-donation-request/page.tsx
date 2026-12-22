"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiArrowLeft } from "react-icons/fi";
import { api } from "@/lib/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import DonationForm, {
  DonationFormValues,
} from "@/components/dashboard/DonationForm";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { user, status } = useCurrentUser();
  const [submitting, setSubmitting] = useState(false);

  const blocked = status === "blocked";

  const handleSubmit = async (values: DonationFormValues) => {
    if (blocked) return;
    setSubmitting(true);
    try {
      await api.post("/api/donations", values);
      toast.success("Donation request created");
      router.push("/dashboard/my-donation-requests");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;
      toast.error(message ?? "Failed to create donation request.");
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6 sm:p-8">
          <div className="skeleton h-6 w-36 rounded-full" />
          <div className="skeleton h-8 w-64 rounded-xl" />
          <div className="skeleton h-4 w-80 rounded-lg" />
        </div>
        <div className="space-y-4 rounded-3xl border border-base-300/80 bg-base-100 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="skeleton h-12 w-full rounded-2xl" />
            <div className="skeleton h-12 w-full rounded-2xl" />
          </div>
          <div className="skeleton h-12 w-full rounded-2xl" />
          <div className="skeleton h-28 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Blocked Warning */}
      {blocked && (
        <div
          role="alert"
          className="alert alert-error rounded-2xl text-white shadow-xs"
        >
          <FiAlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Your account is blocked, so you cannot create a new donation
            request.
          </span>
        </div>
      )}

      {/* Editorial Header */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
        <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

        <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-7">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              New Request
            </span>
            <h1 className="section-title mt-3">Create donation request</h1>
            <p className="mt-1.5 text-sm text-base-content/65">
              Provide recipient details, hospital location, and schedule so
              nearby donors can respond quickly.
            </p>
          </div>

          <Link
            href="/dashboard/my-donation-requests"
            className="btn btn-outline btn-sm h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:text-primary"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            <span>My requests</span>
          </Link>
        </div>
      </section>

      {/* Form Card */}
      <section className="rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs sm:p-8">
        <DonationForm
          requesterName={user.name}
          requesterEmail={user.email}
          submitLabel="Request"
          submitting={submitting}
          disabled={blocked}
          onSubmit={handleSubmit}
        />
      </section>
    </div>
  );
}