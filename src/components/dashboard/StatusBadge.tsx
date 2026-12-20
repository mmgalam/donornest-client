import type { DonationStatus } from "@/types";

const STYLE: Record<DonationStatus, string> = {
  pending: "badge-warning",
  inprogress: "badge-info",
  done: "badge-success",
  canceled: "badge-error",
};

export default function StatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span className={`badge badge-soft ${STYLE[status]} capitalize`}>
      {status}
    </span>
  );
}
