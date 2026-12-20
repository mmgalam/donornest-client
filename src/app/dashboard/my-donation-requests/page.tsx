"use client";
import { useState } from "react";
import { useDonationList } from "@/hooks/useDonationList";
import DonationTable from "@/components/dashboard/DonationTable";
import Pagination from "@/components/dashboard/Pagination";

const FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export default function MyDonationRequestsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  const { requests, totalPages, loading, reload } = useDonationList(
    "/api/donations/my",
    page,
    status,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">My donation requests</h1>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm"
          aria-label="Filter by status"
        >
          {FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : (
        <DonationTable requests={requests} onChanged={reload} />
      )}

      <div className="flex justify-center">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}
