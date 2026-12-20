"use client";
import { useState } from "react";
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
      setV({ ...v, [key]: e.target.value });

  // নতুন request-এ অতীতের তারিখ বাছাই করা যাবে না
  const minDate = initial ? undefined : new Date().toLocaleDateString("en-CA");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit(v);
  };

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={disabled || submitting} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              Requester name
            </span>
            <input
              value={requesterName}
              readOnly
              className="input input-bordered w-full bg-base-200"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              Requester email
            </span>
            <input
              value={requesterEmail}
              readOnly
              className="input input-bordered w-full bg-base-200"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Recipient name</span>
          <input
            value={v.recipientName}
            onChange={set("recipientName")}
            required
            className="input input-bordered w-full"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              Recipient district
            </span>
            <select
              value={v.recipientDistrict}
              onChange={(e) =>
                setV({
                  ...v,
                  recipientDistrict: e.target.value,
                  recipientUpazila: "",
                })
              }
              required
              className="select select-bordered w-full"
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
            <span className="mb-1 block text-sm font-medium">
              Recipient upazila
            </span>
            <select
              value={v.recipientUpazila}
              onChange={set("recipientUpazila")}
              required
              disabled={!v.recipientDistrict}
              className="select select-bordered w-full"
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
          <span className="mb-1 block text-sm font-medium">Hospital name</span>
          <input
            value={v.hospitalName}
            onChange={set("hospitalName")}
            required
            placeholder="e.g. Dhaka Medical College Hospital"
            className="input input-bordered w-full"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">Full address</span>
          <input
            value={v.fullAddress}
            onChange={set("fullAddress")}
            required
            placeholder="e.g. Zahir Raihan Rd, Dhaka"
            className="input input-bordered w-full"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Blood group</span>
            <select
              value={v.bloodGroup}
              onChange={set("bloodGroup")}
              required
              className="select select-bordered w-full"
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
            <span className="mb-1 block text-sm font-medium">
              Donation date
            </span>
            <input
              type="date"
              min={minDate}
              value={v.donationDate}
              onChange={set("donationDate")}
              required
              className="input input-bordered w-full"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              Donation time
            </span>
            <input
              type="time"
              value={v.donationTime}
              onChange={set("donationTime")}
              required
              className="input input-bordered w-full"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium">
            Why is blood needed?
          </span>
          <textarea
            value={v.requestMessage}
            onChange={set("requestMessage")}
            required
            rows={4}
            placeholder="Explain the situation in detail"
            className="textarea textarea-bordered w-full"
          />
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={disabled || submitting}
        className="btn btn-primary mt-6"
      >
        {submitting ? "Please wait..." : submitLabel}
      </button>
    </form>
  );
}
