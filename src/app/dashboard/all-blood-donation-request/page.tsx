"use client";
import { useState } from "react";
import RoleGuard from "@/components/RoleGuard";
import DonationTable from "@/components/dashboard/DonationTable";
import Pagination from "@/components/dashboard/Pagination";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDonationList } from "@/hooks/useDonationList";
import { DONATION_FILTERS } from "@/lib/constants";

function Content() {
  const { role } = useCurrentUser();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  const { requests, totalPages, loading, reload } = useDonationList(
    "/api/donations",
    page,
    status,
  );

  // volunteer শুধু status বদলাতে পারবে। edit ও delete লুকানো
  const can =
    role === "admin" ? undefined : { edit: false, delete: false, status: true };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">All blood donation requests</h1>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm"
          aria-label="Filter by status"
        >
          {DONATION_FILTERS.map((f) => (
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
        <DonationTable requests={requests} onChanged={reload} can={can} />
      )}

      <div className="flex justify-center">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

export default function AllBloodDonationRequestPage() {
  return (
    <RoleGuard allowed={["admin", "volunteer"]}>
      <Content />
    </RoleGuard>
  );
}
