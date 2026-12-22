"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { FiAlertCircle, FiAlertTriangle, FiArrowLeft } from "react-icons/fi";
import { api } from "@/lib/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import StatusBadge from "@/components/dashboard/StatusBadge";
import DonationForm, {
  DonationFormValues,
} from "@/components/dashboard/DonationForm";
import type { DonationRequest } from "@/types";

export default function EditDonationRequestPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { status: userStatus } = useCurrentUser();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [failed, setFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const blocked = userStatus === "blocked";

  useEffect(() => {
    let ignore = false;

    api
      .get(`/api/donations/${id}`)
      .then((res) => {
        if (!ignore) setRequest(res.data);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const initialValues = useMemo<DonationFormValues | undefined>(() => {
    if (!request) return undefined;
    return {
      recipientName: request.recipientName,
      recipientDistrict: request.recipientDistrict,
      recipientUpazila: request.recipientUpazila,
      hospitalName: request.hospitalName,
      fullAddress: request.fullAddress,
      bloodGroup: request.bloodGroup,
      donationDate: request.donationDate,
      donationTime: request.donationTime,
      requestMessage: request.requestMessage,
    };
  }, [request]);

  const handleSubmit = async (values: DonationFormValues) => {
    if (blocked) return;
    setSubmitting(true);
    try {
      await api.patch(`/api/donations/${id}`, values);
      toast.success("Donation request updated");
      router.back();
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;
      toast.error(message ?? "Failed to update donation request.");
      setSubmitting(false);
    }
  };

  if (failed) {
    return (
      <div className="mx-auto w-full max-w-xl py-10">
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-10 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-error/10 text-error">
            <FiAlertCircle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-base-content">
            Request not found
          </h1>
          <p className="mt-1.5 text-sm text-base-content/65">
            This donation request may have been removed or is unavailable.
          </p>
          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-outline btn-sm mt-6 h-10 gap-2 rounded-2xl border-base-300 px-5 hover:border-primary/40 hover:text-primary"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Go back</span>
          </button>
        </div>
      </div>
    );
  }

  if (!request || !initialValues) {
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

  const requestKey = request._id ?? id;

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
            Your account is blocked, so you cannot edit this donation request.
          </span>
        </div>
      )}

      {/* Editorial Header */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
        <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

        <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Edit Request
              </span>
              {request.status && <StatusBadge status={request.status} />}
            </div>

            <h1 className="section-title mt-3">Edit donation request</h1>
            <p className="mt-1.5 text-sm text-base-content/65">
              Update recipient details, hospital location, schedule, or request
              message.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.back()}
            className="btn btn-outline btn-sm h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:text-primary"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        </div>
      </section>

      {/* Form Card */}
      <section className="rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs sm:p-8">
        <DonationForm
          key={requestKey}
          requesterName={request.requesterName}
          requesterEmail={request.requesterEmail}
          initial={initialValues}
          submitLabel="Update donation request"
          submitting={submitting}
          disabled={blocked}
          onSubmit={handleSubmit}
        />
      </section>
    </div>
  );
}
