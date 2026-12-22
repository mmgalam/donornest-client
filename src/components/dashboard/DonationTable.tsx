"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiCheck,
  FiEdit2,
  FiEye,
  FiInbox,
  FiTrash2,
  FiX,
} from "react-icons/fi";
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

type ConfirmState =
  | {
      kind: "delete";
      request: DonationRequest;
      title: string;
      description: string;
      confirmLabel: string;
    }
  | {
      kind: "status";
      request: DonationRequest;
      status: "done" | "canceled";
      title: string;
      description: string;
      confirmLabel: string;
    };

const errorMessage = (err: unknown) =>
  axios.isAxiosError(err)
    ? (err.response?.data?.message as string | undefined)
    : undefined;

export default function DonationTable({ requests, onChanged, can }: Props) {
  const allow = { edit: true, delete: true, status: true, ...can };

  const [pendingConfirm, setPendingConfirm] = useState<ConfirmState | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!pendingConfirm || submitting) return;

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingConfirm(null);
    };

    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [pendingConfirm, submitting]);

  const openDeleteConfirm = (r: DonationRequest) => {
    setPendingConfirm({
      kind: "delete",
      request: r,
      title: "Delete this request?",
      description: `Request for ${r.recipientName} will be permanently removed. This cannot be undone.`,
      confirmLabel: "Yes, delete",
    });
  };

  const openStatusConfirm = (
    r: DonationRequest,
    status: "done" | "canceled",
  ) => {
    setPendingConfirm({
      kind: "status",
      request: r,
      status,
      title: status === "done" ? "Mark as done?" : "Cancel this donation?",
      description: `Update status for ${r.recipientName}'s request to "${status}".`,
      confirmLabel: status === "done" ? "Yes, mark done" : "Yes, cancel",
    });
  };

  const executeConfirm = async () => {
    if (!pendingConfirm) return;
    setSubmitting(true);

    try {
      if (pendingConfirm.kind === "delete") {
        await api.delete(`/api/donations/${pendingConfirm.request._id}`);
        toast.success("Request deleted");
      } else {
        await api.patch(`/api/donations/${pendingConfirm.request._id}/status`, {
          status: pendingConfirm.status,
        });
        toast.success(`Status changed to ${pendingConfirm.status}`);
      }
      setPendingConfirm(null);
      onChanged();
    } catch (err) {
      toast.error(
        errorMessage(err) ??
          (pendingConfirm.kind === "delete"
            ? "Delete failed"
            : "Update failed"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-base-300 bg-base-100 p-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-base-200 text-base-content/50">
          <FiInbox className="h-5 w-5" />
        </div>
        <p className="mt-3 font-medium text-base-content/75">
          No donation requests found.
        </p>
        <p className="mt-1 text-xs text-base-content/55">
          Try adjusting your filters or create a new donation request.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-base-300/90 bg-base-100 shadow-xs">
        <table className="table table-zebra">
          <thead>
            <tr className="border-b border-base-300/80 bg-base-200/60 text-xs uppercase tracking-wider text-base-content/65">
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
          <tbody className="divide-y divide-base-300/50 text-sm">
            {requests.map((r) => {
              const editable =
                r.status === "pending" || r.status === "inprogress";
              return (
                <tr
                  key={r._id}
                  className="transition-colors hover:bg-base-200/40"
                >
                  <td className="font-semibold text-base-content">
                    {r.recipientName}
                  </td>
                  <td className="text-base-content/80">
                    {r.recipientUpazila}, {r.recipientDistrict}
                  </td>
                  <td className="whitespace-nowrap text-base-content/80">
                    {formatDate(r.donationDate)}
                  </td>
                  <td className="whitespace-nowrap text-base-content/80">
                    {formatTime(r.donationTime)}
                  </td>
                  <td>
                    <span className="inline-flex items-center rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-display text-xs font-bold text-primary">
                      {r.bloodGroup}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td>
                    {r.donorName ? (
                      <div className="leading-tight">
                        <p className="font-medium text-base-content">
                          {r.donorName}
                        </p>
                        <p className="text-xs text-base-content/60">
                          {r.donorEmail}
                        </p>
                      </div>
                    ) : (
                      <span className="text-base-content/40">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      {allow.status && r.status === "inprogress" && (
                        <>
                          <button
                            type="button"
                            onClick={() => openStatusConfirm(r, "done")}
                            className="btn btn-success btn-xs gap-1 rounded-lg text-white"
                            title="Mark as done"
                          >
                            <FiCheck className="h-3.5 w-3.5" />
                            <span>Done</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openStatusConfirm(r, "canceled")}
                            className="btn btn-warning btn-xs gap-1 rounded-lg"
                            title="Cancel donation"
                          >
                            <FiX className="h-3.5 w-3.5" />
                            <span>Cancel</span>
                          </button>
                        </>
                      )}
                      {allow.edit && editable && (
                        <Link
                          href={`/dashboard/edit-donation-request/${r._id}`}
                          className="btn btn-ghost btn-xs btn-square rounded-lg hover:bg-base-200"
                          title="Edit"
                          aria-label="Edit request"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      {allow.delete && (
                        <button
                          type="button"
                          onClick={() => openDeleteConfirm(r)}
                          className="btn btn-ghost btn-xs btn-square rounded-lg text-error hover:bg-error/10"
                          title="Delete"
                          aria-label="Delete request"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <Link
                        href={`/donation-requests/${r._id}`}
                        className="btn btn-ghost btn-xs btn-square rounded-lg hover:bg-base-200"
                        title="View details"
                        aria-label="View details"
                      >
                        <FiEye className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Custom Confirmation Modal */}
      {pendingConfirm && (
        <div
          className="modal modal-open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-confirm-title"
        >
          <div className="modal-box max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
            <div className="flex items-start gap-3.5">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  pendingConfirm.kind === "delete"
                    ? "bg-error/12 text-error"
                    : pendingConfirm.status === "done"
                      ? "bg-success/15 text-success"
                      : "bg-warning/20 text-warning-content"
                }`}
              >
                {pendingConfirm.kind === "status" &&
                pendingConfirm.status === "done" ? (
                  <FiCheck className="h-5 w-5" />
                ) : (
                  <FiAlertTriangle className="h-5 w-5" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <h3
                  id="donation-confirm-title"
                  className="font-display text-lg font-bold text-base-content"
                >
                  {pendingConfirm.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-base-content/70">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>

            <div className="modal-action mt-6 gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setPendingConfirm(null)}
                className="btn btn-ghost btn-sm rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={executeConfirm}
                className={`btn btn-sm rounded-xl px-4 ${
                  pendingConfirm.kind === "delete"
                    ? "btn-error text-white"
                    : pendingConfirm.status === "done"
                      ? "btn-success text-white"
                      : "btn-warning"
                }`}
              >
                {submitting ? "Please wait..." : pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close confirmation dialog"
            disabled={submitting}
            onClick={() => setPendingConfirm(null)}
            className="modal-backdrop bg-black/40 backdrop-blur-[1px]"
          />
        </div>
      )}
    </>
  );
}
