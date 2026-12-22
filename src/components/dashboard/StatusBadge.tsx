import type { DonationStatus } from "@/types";

const STYLE: Record<DonationStatus, string> = {
  pending: "badge-warning",
  inprogress: "badge-info",
  done: "badge-success",
  canceled: "badge-error",
};

const LABEL: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

export default function StatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span
      className={`badge badge-soft ${STYLE[status] ?? "badge-ghost"} whitespace-nowrap font-medium`}
    >
      {LABEL[status] ?? status}
    </span>
  );
}
