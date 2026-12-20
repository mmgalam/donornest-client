"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import RoleGuard from "@/components/RoleGuard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { api } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { DonationRequest } from "@/types";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-base-300 py-3 last:border-0 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-base-content/60">{label}</dt>
      <dd className="font-medium sm:col-span-2">{value}</dd>
    </div>
  );
}

function Content() {
  const { id } = useParams<{ id: string }>();
  const { user, status: userStatus } = useCurrentUser();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [failed, setFailed] = useState(false);
  const [donating, setDonating] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // refresh বাড়লে আবার ডেটা আসবে (donate করার পর কাজে লাগে)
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
  }, [id, refresh]);

  const confirmDonation = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setDonating(true);
    try {
      await api.post(`/api/donations/${id}/donate`);
      toast.success("Thank you! Your donation is confirmed.");
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;
      toast.error(message ?? "Donation নিশ্চিত করা যায়নি");
    } finally {
      dialogRef.current?.close();
      setDonating(false);
      setRefresh((r) => r + 1);
    }
  };

  if (failed) {
    return (
      <div className="container-x py-20 text-center">
        <p className="text-lg">Request পাওয়া যায়নি।</p>
        <Link href="/donation-requests" className="btn btn-primary mt-4">
          Back to requests
        </Link>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  const isOwn = request.requesterEmail === user?.email;
  const isBlocked = userStatus === "blocked";
  const isPending = request.status === "pending";

  return (
    <section className="py-12 lg:py-16">
      <div className="container-x max-w-3xl">
        <Link
          href="/donation-requests"
          className="text-sm text-primary hover:underline"
        >
          Back to all requests
        </Link>

        <div className="mt-4 rounded-box border border-base-300 bg-base-100 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="section-title">
              Request for {request.recipientName}
            </h1>
            <StatusBadge status={request.status} />
          </div>

          <dl className="mt-6">
            <Row
              label="Blood group"
              value={
                <span className="font-display text-xl font-bold text-primary">
                  {request.bloodGroup}
                </span>
              }
            />
            <Row label="Recipient" value={request.recipientName} />
            <Row label="District" value={request.recipientDistrict} />
            <Row label="Upazila" value={request.recipientUpazila} />
            <Row label="Hospital" value={request.hospitalName} />
            <Row label="Address" value={request.fullAddress} />
            <Row
              label="Donation date"
              value={formatDate(request.donationDate)}
            />
            <Row
              label="Donation time"
              value={formatTime(request.donationTime)}
            />
            <Row
              label="Requested by"
              value={`${request.requesterName} (${request.requesterEmail})`}
            />
            <Row
              label="Message"
              value={
                <p className="whitespace-pre-line font-normal">
                  {request.requestMessage}
                </p>
              }
            />
          </dl>

          <div className="mt-6">
            {isPending ? (
              <>
                <button
                  onClick={() => dialogRef.current?.showModal()}
                  disabled={isOwn || isBlocked}
                  className="btn btn-primary btn-lg"
                >
                  Donate
                </button>
                {isOwn && (
                  <p className="mt-2 text-sm text-base-content/60">
                    এটি আপনার নিজের request, তাই নিজে donate করা যাবে না।
                  </p>
                )}
                {isBlocked && (
                  <p className="mt-2 text-sm text-error">
                    আপনার account blocked, তাই donate করা যাবে না।
                  </p>
                )}
              </>
            ) : (
              <p className="rounded-box bg-base-200 p-4 text-sm">
                This request is no longer pending, so it cannot accept a new
                donor.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Donate মোডাল */}
      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <h3 className="font-display text-xl font-bold">
            Confirm your donation
          </h3>
          <p className="mt-1 text-sm text-base-content/70">
            Your name and email will be shared with the requester.
          </p>

          <form onSubmit={confirmDonation} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Donor name</span>
              <input
                value={user?.name ?? ""}
                readOnly
                className="input input-bordered w-full bg-base-200"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium">
                Donor email
              </span>
              <input
                value={user?.email ?? ""}
                readOnly
                className="input input-bordered w-full bg-base-200"
              />
            </label>

            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => dialogRef.current?.close()}
                disabled={donating}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={donating}
              >
                {donating ? "Confirming..." : "Confirm"}
              </button>
            </div>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button aria-label="Close">close</button>
        </form>
      </dialog>
    </section>
  );
}

export default function DonationRequestDetailsPage() {
  return (
    <RoleGuard>
      <Content />
    </RoleGuard>
  );
}
