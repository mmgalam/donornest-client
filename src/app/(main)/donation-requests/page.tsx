"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCalendar,
  FiClock,
  FiDroplet,
  FiMapPin,
  FiRefreshCw,
} from "react-icons/fi";
import Pagination from "@/components/dashboard/Pagination";
import Reveal from "@/components/motion/Reveal";
import { formatDate, formatTime } from "@/lib/format";
import type { PublicDonation } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL;
const LIMIT = 9;

type Loaded = {
  page: number;
  reloadKey: number;
  requests: PublicDonation[];
  totalPages: number;
  failed: boolean;
};

export default function DonationRequestsPage() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);

  useEffect(() => {
    let ignore = false;

    axios
      .get(`${API}/api/donations/public`, { params: { page, limit: LIMIT } })
      .then((res) => {
        if (!ignore) {
          setData({
            page,
            reloadKey,
            requests: res.data.requests,
            totalPages: res.data.totalPages,
            failed: false,
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          setData({
            page,
            reloadKey,
            requests: [],
            totalPages: 1,
            failed: true,
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [page, reloadKey]);

  // data-র page বা reloadKey না মিললে নতুন ডেটা আসছে
  const loading = data?.page !== page || data?.reloadKey !== reloadKey;
  const requests = data?.requests ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <section className="py-10 lg:py-16">
      <div className="container-x space-y-8">
        {/* Editorial Header */}
        <header className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <div className="flex flex-wrap items-end justify-between gap-5 p-6 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Pending Requests
              </span>
              <h1 className="section-title mt-3">Blood donation requests</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-base-content/65 sm:text-base">
                These requests are currently waiting for a donor. Open any
                request to review the details and confirm your donation.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {!loading && !data?.failed && (
                <div className="flex items-center gap-2.5 rounded-2xl border border-base-300/70 bg-base-200/50 px-4 py-2 text-xs">
                  <span className="text-base-content/60">Showing</span>
                  <span className="font-display text-sm font-bold text-base-content">
                    {requests.length}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                disabled={loading}
                className="btn btn-outline btn-sm h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:text-primary"
                aria-label="Refresh pending requests"
              >
                <FiRefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Grid / States */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="flex flex-col space-y-4 rounded-3xl border border-base-300/80 bg-base-100 p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-2">
                    <div className="skeleton h-3.5 w-16 rounded-md" />
                    <div className="skeleton h-6 w-40 rounded-lg" />
                  </div>
                  <div className="skeleton h-14 w-14 shrink-0 rounded-2xl" />
                </div>
                <div className="space-y-2.5 pt-2">
                  <div className="skeleton h-4 w-4/5 rounded-md" />
                  <div className="skeleton h-4 w-3/5 rounded-md" />
                  <div className="skeleton h-4 w-1/2 rounded-md" />
                </div>
                <div className="skeleton mt-auto h-11 w-full rounded-2xl" />
              </div>
            ))}
          </div>
        ) : data?.failed ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-12 text-center shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-error/10 text-error">
              <FiAlertCircle className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-lg font-bold text-base-content">
              Could not load requests
            </p>
            <p className="mt-1 text-sm text-base-content/65">
              Something went wrong while fetching pending requests. Please try
              again.
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="btn btn-primary btn-sm mt-5 gap-2 rounded-xl px-5"
            >
              <FiRefreshCw className="h-3.5 w-3.5" />
              <span>Try again</span>
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-12 text-center shadow-xs">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FiDroplet className="h-6 w-6" />
            </div>
            <p className="mt-4 font-display text-lg font-bold text-base-content">
              No pending requests right now
            </p>
            <p className="mt-1 text-sm text-base-content/65">
              Check back soon or search for donors in your area.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((r, i) => (
              <Reveal key={r._id} delay={(i % 3) * 0.06} className="h-full">
                <article className="group flex h-full flex-col rounded-3xl border border-base-300/80 bg-base-100 p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/55">
                        Recipient
                      </p>
                      <h2 className="mt-0.5 truncate font-display text-xl font-bold text-base-content">
                        {r.recipientName}
                      </h2>
                    </div>

                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-lg font-bold text-primary-content shadow-xs">
                      {r.bloodGroup}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-base-300/60 pt-4 text-sm text-base-content/80">
                    <li className="flex items-start gap-2.5">
                      <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="line-clamp-1">
                        {r.recipientUpazila}, {r.recipientDistrict}
                      </span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <FiCalendar className="h-4 w-4 shrink-0 text-primary" />
                      <span>{formatDate(r.donationDate)}</span>
                    </li>
                    <li className="flex items-center gap-2.5">
                      <FiClock className="h-4 w-4 shrink-0 text-primary" />
                      <span>{formatTime(r.donationTime)}</span>
                    </li>
                  </ul>

                  <Link
                    href={`/donation-requests/${r._id}`}
                    className="btn btn-primary mt-6 h-11 w-full gap-2 rounded-2xl shadow-xs"
                  >
                    <span>View</span>
                    <FiArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-base-content/60">
              Page{" "}
              <span className="font-semibold text-base-content">{page}</span> of{" "}
              <span className="font-semibold text-base-content">
                {totalPages}
              </span>
            </p>
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
            />
          </div>
        )}
      </div>
    </section>
  );
}
