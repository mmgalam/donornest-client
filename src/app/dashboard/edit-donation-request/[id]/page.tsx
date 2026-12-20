"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import DonationForm, {
  DonationFormValues,
} from "@/components/dashboard/DonationForm";
import type { DonationRequest } from "@/types";

export default function EditDonationRequestPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [failed, setFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/api/donations/${id}`)
      .then((res) => setRequest(res.data))
      .catch(() => setFailed(true));
  }, [id]);

  const handleSubmit = async (values: DonationFormValues) => {
    setSubmitting(true);
    try {
      await api.patch(`/api/donations/${id}`, values);
      toast.success("Request updated");
      router.back();
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;
      toast.error(message ?? "আপডেট ব্যর্থ হয়েছে");
      setSubmitting(false);
    }
  };

  if (failed) {
    return <p className="p-10 text-center">Request পাওয়া যায়নি।</p>;
  }

  if (!request) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-box border border-base-300 bg-base-100 p-5 sm:p-8">
        <h1 className="section-title">Edit donation request</h1>

        <div className="mt-6">
          <DonationForm
            requesterName={request.requesterName}
            requesterEmail={request.requesterEmail}
            initial={{
              recipientName: request.recipientName,
              recipientDistrict: request.recipientDistrict,
              recipientUpazila: request.recipientUpazila,
              hospitalName: request.hospitalName,
              fullAddress: request.fullAddress,
              bloodGroup: request.bloodGroup,
              donationDate: request.donationDate,
              donationTime: request.donationTime,
              requestMessage: request.requestMessage,
            }}
            submitLabel="Update donation request"
            submitting={submitting}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </div>
  );
}
