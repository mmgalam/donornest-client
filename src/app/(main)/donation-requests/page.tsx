"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { FiCalendar, FiClock, FiMapPin } from "react-icons/fi";
import Pagination from "@/components/dashboard/Pagination";
import Reveal from "@/components/motion/Reveal";
import { formatDate, formatTime } from "@/lib/format";
import type { PublicDonation } from "@/types";

const API = process.env.NEXT_PUBLIC_API_URL;
const LIMIT = 9;

type Loaded = {
  page: number;
  requests: PublicDonation[];
  totalPages: number;
  failed: boolean;
};

export default function DonationRequestsPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Loaded | null>(null);

  useEffect(() => {
    let ignore = false;

    axios
      .get(`${API}/api/donations/public`, { params: { page, limit: LIMIT } })
      .then((res) => {
        if (!ignore) {
          setData({
            page,
            requests: res.data.requests,
            totalPages: res.data.totalPages,
            failed: false,
          });
        }
      })
      .catch(() => {
        if (!ignore)
          setData({ page, requests: [], totalPages: 1, failed: true });
      });

    return () => {
      ignore = true;
    };
  }, [page]);

  // data-র page আর বর্তমান page না মিললে নতুন ডেটা আসছে
  const loading = data?.page !== page;
  const requests = data?.requests ?? [];

  return (
    <section className="py-12 lg:py-16">
      <div className="container-x">
        <h1 className="section-title">Blood donation requests</h1>
        <p className="section-sub">
          These requests are still waiting for a donor. Open one to see the
          details and donate.
        </p>

        {loading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : data?.failed ? (
          <p className="mt-10 text-center text-error">
            Requests আনা যায়নি। একটু পরে আবার চেষ্টা করুন।
          </p>
        ) : requests.length === 0 ? (
          <div className="mt-10 rounded-box border border-dashed border-base-300 p-12 text-center text-base-content/60">
            There are no pending requests right now.
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((r, i) => (
              <Reveal key={r._id} delay={(i % 3) * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-box border border-base-300 bg-base-100 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-base-content/60">Recipient</p>
                      <h2 className="truncate font-display text-xl font-bold">
                        {r.recipientName}
                      </h2>
                    </div>
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-xl font-bold text-white">
                      {r.bloodGroup}
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2 text-sm text-base-content/80">
                    <li className="flex items-start gap-2">
                      <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>
                        {r.recipientUpazila}, {r.recipientDistrict}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FiCalendar className="h-4 w-4 shrink-0 text-primary" />
                      <span>{formatDate(r.donationDate)}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <FiClock className="h-4 w-4 shrink-0 text-primary" />
                      <span>{formatTime(r.donationTime)}</span>
                    </li>
                  </ul>

                  <Link
                    href={`/donation-requests/${r._id}`}
                    className="btn btn-primary mt-auto w-full"
                  >
                    View
                  </Link>
                </article>
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Pagination
            page={page}
            totalPages={data?.totalPages ?? 1}
            onChange={setPage}
          />
        </div>
      </div>
    </section>
  );
}
