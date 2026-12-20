"use client";
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import { FiCheck, FiEdit2, FiEye, FiTrash2, FiX } from "react-icons/fi";
import { api } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/types";
import StatusBadge from "./StatusBadge";

type Can = { edit?: boolean; delete?: boolean; status?: boolean };

type Props = {
  requests: DonationRequest[];
  onChanged: () => void;
  can?: Can;
};

const confirmAction = async (
  title: string,
  text: string,
  confirmText: string,
) => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#b3122f",
    confirmButtonText: confirmText,
  });
  return result.isConfirmed;
};

const errorMessage = (err: unknown) =>
  axios.isAxiosError(err)
    ? (err.response?.data?.message as string | undefined)
    : undefined;

export default function DonationTable({ requests, onChanged, can }: Props) {
  const allow = { edit: true, delete: true, status: true, ...can };

  const handleDelete = async (r: DonationRequest) => {
    const ok = await confirmAction(
      "Delete this request?",
      "This cannot be undone.",
      "Yes, delete",
    );
    if (!ok) return;
    try {
      await api.delete(`/api/donations/${r._id}`);
      toast.success("Request deleted");
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err) ?? "Delete failed");
    }
  };

  const handleStatus = async (
    r: DonationRequest,
    status: "done" | "canceled",
  ) => {
    const ok = await confirmAction(
      status === "done" ? "Mark as done?" : "Cancel this donation?",
      `Request for ${r.recipientName}`,
      status === "done" ? "Yes, mark done" : "Yes, cancel",
    );
    if (!ok) return;
    try {
      await api.patch(`/api/donations/${r._id}/status`, { status });
      toast.success(`Status changed to ${status}`);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err) ?? "Update failed");
    }
  };

  if (requests.length === 0) {
    return (
      <div className="rounded-box border border-dashed border-base-300 bg-base-100 p-10 text-center text-base-content/60">
        No donation requests found.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
      <table className="table">
        <thead>
          <tr>
            <th>Recipient</th>
            <th>Location</th>
            <th>Date</th>
            <th>Time</th>
            <th>Blood</th>
            <th>Status</th>
            <th>Donor</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((r) => {
            const editable =
              r.status === "pending" || r.status === "inprogress";
            return (
              <tr key={r._id}>
                <td className="font-medium">{r.recipientName}</td>
                <td>
                  {r.recipientUpazila}, {r.recipientDistrict}
                </td>
                <td className="whitespace-nowrap">
                  {formatDate(r.donationDate)}
                </td>
                <td className="whitespace-nowrap">
                  {formatTime(r.donationTime)}
                </td>
                <td>
                  <span className="font-display font-bold text-primary">
                    {r.bloodGroup}
                  </span>
                </td>
                <td>
                  <StatusBadge status={r.status} />
                </td>
                <td>
                  {r.donorName ? (
                    <div className="text-sm">
                      <p className="font-medium">{r.donorName}</p>
                      <p className="text-base-content/60">{r.donorEmail}</p>
                    </div>
                  ) : (
                    <span className="text-base-content/40">-</span>
                  )}
                </td>
                <td>
                  <div className="flex flex-wrap justify-end gap-1">
                    {allow.status && r.status === "inprogress" && (
                      <>
                        <button
                          onClick={() => handleStatus(r, "done")}
                          className="btn btn-success btn-xs text-white"
                          title="Mark as done"
                        >
                          <FiCheck /> Done
                        </button>
                        <button
                          onClick={() => handleStatus(r, "canceled")}
                          className="btn btn-warning btn-xs"
                          title="Cancel donation"
                        >
                          <FiX /> Cancel
                        </button>
                      </>
                    )}
                    {allow.edit && editable && (
                      <Link
                        href={`/dashboard/edit-donation-request/${r._id}`}
                        className="btn btn-ghost btn-xs btn-square"
                        title="Edit"
                        aria-label="Edit request"
                      >
                        <FiEdit2 />
                      </Link>
                    )}
                    {allow.delete && (
                      <button
                        onClick={() => handleDelete(r)}
                        className="btn btn-ghost btn-xs btn-square text-error"
                        title="Delete"
                        aria-label="Delete request"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                    <Link
                      href={`/donation-requests/${r._id}`}
                      className="btn btn-ghost btn-xs btn-square"
                      title="View details"
                      aria-label="View details"
                    >
                      <FiEye />
                    </Link>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
