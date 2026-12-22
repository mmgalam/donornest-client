"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiPlusCircle,
  FiRefreshCw,
  FiRotateCcw,
  FiSearch,
  FiX,
} from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDonationList } from "@/hooks/useDonationList";
import DonationTable from "@/components/dashboard/DonationTable";
import Pagination from "@/components/dashboard/Pagination";
import { DONATION_FILTERS } from "@/lib/constants";

const STATUS_DOT: Record<string, string> = {
  "": "bg-base-content/50",
  pending: "bg-warning",
  inprogress: "bg-info",
  done: "bg-success",
  canceled: "bg-error",
};

export default function MyDonationRequestsPage() {
  const { status: userStatus } = useCurrentUser();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const isBlocked = userStatus === "blocked";

  const { requests, totalPages, loading, reload } = useDonationList(
    "/api/donations/my",
    page,
    status,
  );

  const can = useMemo(
    () => ({ edit: !isBlocked, delete: !isBlocked, status: true }),
    [isBlocked],
  );

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return requests;

    return requests.filter((r) =>
      [
        r.recipientName,
        r.hospitalName,
        r.recipientDistrict,
        r.recipientUpazila,
        r.bloodGroup,
        r.donorName ?? "",
        r.donorEmail ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [requests, search]);

  const hasActiveFilters = Boolean(status || search.trim());

  const handleStatusChange = (nextStatus: string) => {
    setStatus(nextStatus);
    setPage(1);
  };

  const handleReset = () => {
    setStatus("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Blocked Warning */}
      {isBlocked && (
        <div
          role="alert"
          className="alert alert-error rounded-2xl text-white shadow-xs"
        >
          <FiAlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Your account is blocked. You cannot create, edit, or delete donation
            requests.
          </span>
        </div>
      )}

      {/* Editorial Header + Search & Status Filters */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
        <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

        <div className="p-5 sm:p-7">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                My Requests
              </span>
              <h1 className="section-title mt-3">My donation requests</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-base-content/65">
                Track all blood donation requests you have created, filter by
                status, or update in-progress outcomes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
              <div className="flex items-center gap-2.5 rounded-2xl border border-base-300/70 bg-base-200/50 px-4 py-2 text-xs">
                <span className="text-base-content/60">Visible</span>
                <span className="font-display text-sm font-bold text-base-content">
                  {filteredRequests.length}
                  {search.trim() ? ` / ${requests.length}` : ""}
                </span>
              </div>

              <button
                type="button"
                onClick={reload}
                disabled={loading}
                className="btn btn-outline btn-sm h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:text-primary"
                aria-label="Refresh my requests"
              >
                <FiRefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>

              {!isBlocked && (
                <Link
                  href="/dashboard/create-donation-request"
                  className="btn btn-primary btn-sm h-10 gap-2 rounded-2xl px-4 whitespace-nowrap shadow-xs"
                >
                  <FiPlusCircle className="h-4 w-4" />
                  <span>Create request</span>
                </Link>
              )}
            </div>
          </div>

          {/* Search Input Row */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block flex-1">
              <FiSearch className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by recipient, hospital, upazila, district, blood group, or donor..."
                className="input input-bordered h-11 w-full rounded-2xl border-base-300/90 bg-base-200/35 pr-10 pl-11 text-sm transition-colors focus:border-primary focus:bg-base-100 focus:outline-none"
                aria-label="Search my donation requests"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-base-content/50 hover:bg-base-200 hover:text-base-content"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-ghost btn-sm h-11 gap-1.5 rounded-2xl px-4 text-base-content/75 hover:bg-base-200 hover:text-base-content whitespace-nowrap"
              >
                <FiRotateCcw className="h-3.5 w-3.5" />
                <span>Reset all</span>
              </button>
            )}
          </div>

          {/* Spacious Status Tabs (Mobile Select + Desktop Grid) */}
          <div className="mt-5 border-t border-base-300/60 pt-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-base-content/50">
                Filter by status
              </span>
              {status && (
                <button
                  type="button"
                  onClick={() => handleStatusChange("")}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Show all statuses
                </button>
              )}
            </div>

            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="select select-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 md:hidden"
              aria-label="Filter by status"
            >
              {DONATION_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            <div
              role="group"
              aria-label="Filter by status"
              className="hidden gap-2.5 md:grid md:grid-cols-3 lg:grid-cols-5"
            >
              {DONATION_FILTERS.map((f) => {
                const active = status === f.value;
                return (
                  <button
                    key={f.value || "all"}
                    type="button"
                    onClick={() => handleStatusChange(f.value)}
                    aria-pressed={active}
                    className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all ${
                      active
                        ? "border-primary/40 bg-primary/6 text-base-content shadow-2xs"
                        : "border-base-300/75 bg-base-100 text-base-content/70 hover:border-base-300 hover:bg-base-200/45 hover:text-base-content"
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        STATUS_DOT[f.value] ?? "bg-base-content/40"
                      }`}
                    />
                    <span className="truncate text-sm font-semibold">
                      {f.label}
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Table / Loading State */}
      <section aria-busy={loading}>
        {loading && requests.length === 0 ? (
          <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6">
            <div className="skeleton h-11 w-full rounded-2xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
          </div>
        ) : filteredRequests.length === 0 && search.trim() ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-base-200 text-base-content/55">
              <FiAlertCircle className="h-5 w-5" />
            </div>
            <p className="mt-3 font-medium text-base-content">
              No matching requests on this page
            </p>
            <p className="mt-1 text-xs text-base-content/60">
              Try clearing your search query or switching status tabs.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-outline btn-sm mt-4 rounded-xl"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className={loading ? "opacity-60 transition-opacity" : ""}>
            <DonationTable
              requests={filteredRequests}
              onChanged={reload}
              can={can}
            />
          </div>
        )}
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-base-content/60">
            Page <span className="font-semibold text-base-content">{page}</span>{" "}
            of{" "}
            <span className="font-semibold text-base-content">
              {totalPages}
            </span>
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}
