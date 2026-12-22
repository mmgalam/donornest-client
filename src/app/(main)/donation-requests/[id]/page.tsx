"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiDroplet,
  FiHeart,
  FiHome,
  FiMapPin,
  FiMessageSquare,
  FiUser,
} from "react-icons/fi";
import RoleGuard from "@/components/RoleGuard";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { api } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { DonationRequest } from "@/types";

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-base-300/70 bg-base-200/35 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-base-100 text-primary shadow-2xs ring-1 ring-base-300/70">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-base-content/55">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-semibold text-base-content wrap-break-word">
          {value}
        </dd>
      </div>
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
      toast.error(message ?? "Failed to confirm donation. Please try again.");
    } finally {
      dialogRef.current?.close();
      setDonating(false);
      setRefresh((r) => r + 1);
    }
  };

  if (failed) {
    return (
      <section className="py-14 lg:py-20">
        <div className="container-x max-w-xl">
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-10 text-center shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-error/10 text-error">
              <FiAlertCircle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 font-display text-xl font-bold text-base-content">
              Request not found
            </h1>
            <p className="mt-1.5 text-sm text-base-content/65">
              This donation request may have been removed or the link is
              invalid.
            </p>
            <Link
              href="/donation-requests"
              className="btn btn-primary mt-6 gap-2 rounded-2xl px-5"
            >
              <FiArrowLeft className="h-4 w-4" />
              <span>Back to requests</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!request) {
    return (
      <section className="py-12 lg:py-16">
        <div className="container-x max-w-4xl space-y-6">
          <div className="skeleton h-9 w-40 rounded-xl" />
          <div className="space-y-4 rounded-3xl border border-base-300/80 bg-base-100 p-6 sm:p-8">
            <div className="skeleton h-6 w-36 rounded-full" />
            <div className="skeleton h-9 w-72 rounded-xl" />
            <div className="grid gap-4 pt-4 sm:grid-cols-2">
              <div className="skeleton h-20 w-full rounded-2xl" />
              <div className="skeleton h-20 w-full rounded-2xl" />
              <div className="skeleton h-20 w-full rounded-2xl" />
              <div className="skeleton h-20 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const isOwn = request.requesterEmail === user?.email;
  const isBlocked = userStatus === "blocked";
  const isPending = request.status === "pending";

  return (
    <section className="py-10 lg:py-16">
      <div className="container-x max-w-4xl space-y-6">
        {/* Back Link */}
        <div>
          <Link
            href="/donation-requests"
            className="btn btn-ghost btn-sm gap-2 rounded-xl px-3 text-base-content/75 hover:bg-base-200 hover:text-base-content"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Back to all requests</span>
          </Link>
        </div>

        {/* Main Editorial Card */}
        <article className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-base-300/70 p-6 sm:p-8">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Blood Donation Request
                </span>
                <StatusBadge status={request.status} />
              </div>

              <h1 className="section-title mt-3">
                Request for {request.recipientName}
              </h1>
              <p className="mt-1.5 text-sm text-base-content/65">
                Requested by{" "}
                <span className="font-semibold text-base-content">
                  {request.requesterName}
                </span>{" "}
                ({request.requesterEmail})
              </p>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-primary/25 bg-primary/8 px-4 py-3">
              <FiDroplet className="h-5 w-5 text-primary" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary/80">
                  Blood group
                </p>
                <p className="font-display text-2xl font-bold leading-none text-primary">
                  {request.bloodGroup}
                </p>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="space-y-6 p-6 sm:p-8">
            <dl className="grid gap-3.5 sm:grid-cols-2">
              <InfoItem
                icon={FiUser}
                label="Recipient"
                value={request.recipientName}
              />
              <InfoItem
                icon={FiHome}
                label="Hospital"
                value={request.hospitalName}
              />
              <InfoItem
                icon={FiMapPin}
                label="District & Upazila"
                value={`${request.recipientUpazila}, ${request.recipientDistrict}`}
              />
              <InfoItem
                icon={FiMapPin}
                label="Full address"
                value={request.fullAddress}
              />
              <InfoItem
                icon={FiCalendar}
                label="Donation date"
                value={formatDate(request.donationDate)}
              />
              <InfoItem
                icon={FiClock}
                label="Donation time"
                value={formatTime(request.donationTime)}
              />
            </dl>

            {/* Request Message */}
            <div className="rounded-2xl border border-base-300/75 bg-base-200/35 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-base-content/60">
                <FiMessageSquare className="h-3.5 w-3.5 text-primary" />
                <span>Request message</span>
              </div>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-base-content/85">
                {request.requestMessage}
              </p>
            </div>

            {/* Action Area */}
            <div className="border-t border-base-300/70 pt-6">
              {isPending ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    {isOwn ? (
                      <p className="inline-flex items-center gap-2 text-sm text-base-content/65">
                        <FiAlertCircle className="h-4 w-4 shrink-0 text-warning" />
                        <span>
                          This is your own request, so you cannot donate to it.
                        </span>
                      </p>
                    ) : isBlocked ? (
                      <p className="inline-flex items-center gap-2 text-sm font-medium text-error">
                        <FiAlertTriangle className="h-4 w-4 shrink-0" />
                        <span>
                          Your account is blocked, so you cannot confirm a
                          donation.
                        </span>
                      </p>
                    ) : (
                      <p className="text-sm text-base-content/70">
                        Ready to help? Confirm your donation to share your
                        contact info with the requester.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => dialogRef.current?.showModal()}
                    disabled={isOwn || isBlocked}
                    className="btn btn-primary h-12 gap-2 rounded-2xl px-7 whitespace-nowrap shadow-xs"
                  >
                    <FiHeart className="h-4 w-4" />
                    <span>Donate</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-2xl border border-base-300/80 bg-base-200/50 p-4 text-sm text-base-content/75">
                  <FiAlertCircle className="h-4 w-4 shrink-0 text-base-content/60" />
                  <span>
                    This request is no longer pending, so it cannot accept a new
                    donor.
                  </span>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>

      {/* Donate Confirmation Modal */}
      <dialog ref={dialogRef} className="modal">
        <div className="modal-box max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <FiHeart className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-base-content">
                Confirm your donation
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-base-content/70">
                Your name and email will be shared with the requester and the
                status will change to{" "}
                <span className="font-semibold text-base-content">
                  inprogress
                </span>
                .
              </p>
            </div>
          </div>

          <form onSubmit={confirmDonation} className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-base-content/80">
                Donor name
              </span>
              <input
                value={user?.name ?? ""}
                readOnly
                className="input input-bordered h-11 w-full cursor-not-allowed rounded-2xl border-base-300/80 bg-base-200/75 text-sm text-base-content/75"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-base-content/80">
                Donor email
              </span>
              <input
                value={user?.email ?? ""}
                readOnly
                className="input input-bordered h-11 w-full cursor-not-allowed rounded-2xl border-base-300/80 bg-base-200/75 text-sm text-base-content/75"
              />
            </label>

            <div className="modal-action mt-6 gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-sm rounded-xl"
                onClick={() => dialogRef.current?.close()}
                disabled={donating}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm rounded-xl px-5"
                disabled={donating}
              >
                {donating ? "Confirming..." : "Confirm"}
              </button>
            </div>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop bg-black/40 backdrop-blur-[1px]">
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