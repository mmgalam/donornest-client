"use client";

import { useState } from "react";
import {
  FiCalendar,
  FiClock,
  FiDroplet,
  FiMapPin,
  FiSend,
  FiUser,
} from "react-icons/fi";
import { BLOOD_GROUPS } from "@/lib/constants";
import { useLocationByName } from "@/hooks/useLocation";

export type DonationFormValues = {
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

export const EMPTY_DONATION: DonationFormValues = {
  recipientName: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

type Props = {
  requesterName: string;
  requesterEmail: string;
  initial?: DonationFormValues;
  submitLabel: string;
  submitting: boolean;
  disabled?: boolean;
  onSubmit: (values: DonationFormValues) => void;
};

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const fieldClass =
  "h-11 w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none";

const textareaClass =
  "w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none";

export default function DonationForm({
  requesterName,
  requesterEmail,
  initial,
  submitLabel,
  submitting,
  disabled = false,
  onSubmit,
}: Props) {
  const [v, setV] = useState<DonationFormValues>(initial ?? EMPTY_DONATION);
  const { districts, upazilas } = useLocationByName(v.recipientDistrict);

  const set =
    (key: keyof DonationFormValues) => (e: React.ChangeEvent<Field>) =>
      setV((prev) => ({ ...prev, [key]: e.target.value }));

  // নতুন request-এ অতীতের তারিখ বাছাই করা যাবে না
  const minDate = initial ? undefined : new Date().toLocaleDateString("en-CA");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(v);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <fieldset disabled={disabled || submitting} className="space-y-6">
        {/* Requester Info */}
        <div className="rounded-2xl border border-base-300/75 bg-base-200/40 p-4 sm:p-5">
          <div className="mb-3.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-base-content/55">
            <FiUser className="h-3.5 w-3.5 text-primary" />
            <span>Requester information (read-only)</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-base-content/80">
                Requester name
              </span>
              <input
                value={requesterName}
                readOnly
                className="input input-bordered h-11 w-full cursor-not-allowed rounded-2xl border-base-300/80 bg-base-200/75 text-sm text-base-content/70"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-base-content/80">
                Requester email
              </span>
              <input
                value={requesterEmail}
                readOnly
                className="input input-bordered h-11 w-full cursor-not-allowed rounded-2xl border-base-300/80 bg-base-200/75 text-sm text-base-content/70"
              />
            </label>
          </div>
        </div>

        {/* Recipient & Location */}
        <div className="space-y-4 rounded-2xl border border-base-300/75 bg-base-100 p-4 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-base-content">
            <FiMapPin className="h-4 w-4 text-primary" />
            <span>Recipient &amp; location</span>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              Recipient name
            </span>
            <input
              value={v.recipientName}
              onChange={set("recipientName")}
              required
              placeholder="Patient full name"
              className={`input input-bordered ${fieldClass}`}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Recipient district
              </span>
              <select
                value={v.recipientDistrict}
                onChange={(e) =>
                  setV((prev) => ({
                    ...prev,
                    recipientDistrict: e.target.value,
                    recipientUpazila: "",
                  }))
                }
                required
                className={`select select-bordered ${fieldClass}`}
              >
                <option value="" disabled>
                  Select district
                </option>
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Recipient upazila
              </span>
              <select
                value={v.recipientUpazila}
                onChange={set("recipientUpazila")}
                required
                disabled={!v.recipientDistrict}
                className={`select select-bordered ${fieldClass}`}
              >
                <option value="" disabled>
                  Select upazila
                </option>
                {upazilas.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              Hospital name
            </span>
            <input
              value={v.hospitalName}
              onChange={set("hospitalName")}
              required
              placeholder="e.g. Dhaka Medical College Hospital"
              className={`input input-bordered ${fieldClass}`}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              Full address
            </span>
            <input
              value={v.fullAddress}
              onChange={set("fullAddress")}
              required
              placeholder="e.g. Zahir Raihan Rd, Dhaka"
              className={`input input-bordered ${fieldClass}`}
            />
          </label>
        </div>

        {/* Blood Group, Schedule & Message */}
        <div className="space-y-4 rounded-2xl border border-base-300/75 bg-base-100 p-4 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-base-content">
            <FiDroplet className="h-4 w-4 text-primary" />
            <span>Donation schedule &amp; details</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Blood group
              </span>
              <select
                value={v.bloodGroup}
                onChange={set("bloodGroup")}
                required
                className={`select select-bordered ${fieldClass}`}
              >
                <option value="" disabled>
                  Select
                </option>
                {BLOOD_GROUPS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium">
                <FiCalendar className="h-3.5 w-3.5 text-base-content/60" />
                <span>Donation date</span>
              </span>
              <input
                type="date"
                min={minDate}
                value={v.donationDate}
                onChange={set("donationDate")}
                required
                className={`input input-bordered ${fieldClass}`}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium">
                <FiClock className="h-3.5 w-3.5 text-base-content/60" />
                <span>Donation time</span>
              </span>
              <input
                type="time"
                value={v.donationTime}
                onChange={set("donationTime")}
                required
                className={`input input-bordered ${fieldClass}`}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              Why is blood needed?
            </span>
            <textarea
              value={v.requestMessage}
              onChange={set("requestMessage")}
              required
              rows={4}
              placeholder="Explain the situation in detail"
              className={`textarea textarea-bordered ${textareaClass}`}
            />
          </label>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300/60 pt-5">
        {disabled ? (
          <p className="text-xs font-medium text-error">
            Blocked users cannot create or submit donation requests.
          </p>
        ) : initial ? (
          <p className="text-xs text-base-content/60">
            Changes will be saved immediately.
          </p>
        ) : (
          <p className="text-xs text-base-content/60">
            Status defaults to <span className="font-semibold">pending</span>{" "}
            until a donor confirms.
          </p>
        )}

        <button
          type="submit"
          disabled={disabled || submitting}
          className="btn btn-primary h-11 gap-2 whitespace-nowrap rounded-2xl px-6 shadow-xs"
        >
          <FiSend className="h-4 w-4" />
          <span>{submitting ? "Please wait..." : submitLabel}</span>
        </button>
      </div>
    </form>
  );
}
