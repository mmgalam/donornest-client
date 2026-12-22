"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiCalendar,
  FiCreditCard,
  FiHeart,
  FiRefreshCw,
} from "react-icons/fi";
import RoleGuard from "@/components/RoleGuard";
import Pagination from "@/components/dashboard/Pagination";
import { api } from "@/lib/api";

type Fund = { _id: string; name: string; amount: number; createdAt: string };
type Loaded = { key: string; funds: Fund[]; totalPages: number };

const PRESETS = [5, 10, 25, 50];

const errorMessage = (err: unknown) =>
  axios.isAxiosError(err)
    ? (err.response?.data?.message as string | undefined)
    : undefined;

function FundingSkeleton() {
  return (
    <section className="py-10 lg:py-16">
      <div className="container-x space-y-6">
        <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6 sm:p-8">
          <div className="skeleton h-6 w-36 rounded-full" />
          <div className="skeleton h-8 w-48 rounded-xl" />
          <div className="skeleton h-4 w-80 rounded-lg" />
        </div>
        <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6">
          <div className="skeleton h-11 w-full rounded-2xl" />
          <div className="skeleton h-14 w-full rounded-2xl" />
          <div className="skeleton h-14 w-full rounded-2xl" />
          <div className="skeleton h-14 w-full rounded-2xl" />
        </div>
      </div>
    </section>
  );
}

function Content() {
  const router = useRouter();
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const canceled = params.get("canceled");

  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);

  const [amount, setAmount] = useState("10");
  const [paying, setPaying] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const handledReturn = useRef(false);

  const key = `${page}|${refresh}`;

  // তালিকা আনা
  useEffect(() => {
    let ignore = false;

    api
      .get("/api/funding", { params: { page, limit: 10 } })
      .then((res) => {
        if (!ignore) {
          setData({
            key,
            funds: res.data.funds,
            totalPages: res.data.totalPages,
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Could not load funding records.");
          setData({ key, funds: [], totalPages: 1 });
        }
      });

    return () => {
      ignore = true;
    };
  }, [key, page]);

  // Stripe থেকে ফিরে আসার পর payment যাচাই
  useEffect(() => {
    if (handledReturn.current) return;

    if (canceled) {
      handledReturn.current = true;
      toast("Payment was canceled.");
      router.replace("/funding");
      return;
    }

    if (!sessionId) return;
    handledReturn.current = true;

    api
      .post("/api/funding/verify", { sessionId })
      .then(() => {
        toast.success("Thank you for your contribution!");
        setRefresh((r) => r + 1);
      })
      .catch((err) =>
        toast.error(errorMessage(err) ?? "Could not verify payment."),
      )
      .finally(() => router.replace("/funding"));
  }, [sessionId, canceled, router]);

  const startPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = Number(amount);

    if (!Number.isInteger(value) || value < 1 || value > 10000) {
      return toast.error("Please enter a whole number between $1 and $10,000.");
    }

    setPaying(true);
    try {
      const res = await api.post("/api/funding/checkout", { amount: value });
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(
        errorMessage(err) ?? "Could not start payment. Please try again.",
      );
      setPaying(false);
    }
  };

  const loading = data?.key !== key;
  const funds = data?.funds ?? [];
  const totalPages = data?.totalPages ?? 1;

  return (
    <section className="py-10 lg:py-16">
      <div className="container-x space-y-6">
        {/* Editorial Header */}
        <header className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <div className="flex flex-wrap items-end justify-between gap-5 p-6 sm:p-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Community Support
              </span>
              <h1 className="section-title mt-3">Funding</h1>
              <p className="mt-1.5 max-w-2xl text-sm text-base-content/65 sm:text-base">
                Contributions from our community help us run DonorNest and reach
                more people in need.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRefresh((r) => r + 1)}
                disabled={loading}
                className="btn btn-outline btn-sm h-11 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:text-primary"
                aria-label="Refresh funding list"
              >
                <FiRefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={() => dialogRef.current?.showModal()}
                className="btn btn-primary h-11 gap-2 rounded-2xl px-5 whitespace-nowrap shadow-xs"
              >
                <FiHeart className="h-4 w-4" />
                <span>Give fund</span>
              </button>
            </div>
          </div>
        </header>

        {/* Table / States */}
        <div aria-busy={loading}>
          {loading && funds.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6">
              <div className="skeleton h-11 w-full rounded-2xl" />
              <div className="skeleton h-14 w-full rounded-2xl" />
              <div className="skeleton h-14 w-full rounded-2xl" />
              <div className="skeleton h-14 w-full rounded-2xl" />
            </div>
          ) : funds.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-12 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <FiHeart className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-base-content">
                No funds yet
              </p>
              <p className="mt-1 text-sm text-base-content/65">
                Be the first to contribute and support the community.
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.showModal()}
                className="btn btn-primary btn-sm mt-5 gap-2 rounded-xl px-5"
              >
                <FiHeart className="h-3.5 w-3.5" />
                <span>Give fund</span>
              </button>
            </div>
          ) : (
            <div
              className={`overflow-x-auto rounded-3xl border border-base-300/90 bg-base-100 shadow-xs ${
                loading ? "opacity-60 transition-opacity" : ""
              }`}
            >
              <table className="table table-zebra">
                <thead>
                  <tr className="border-b border-base-300/80 bg-base-200/60 text-xs uppercase tracking-wider text-base-content/65">
                    <th>Contributor</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-300/50 text-sm">
                  {funds.map((f) => (
                    <tr
                      key={f._id}
                      className="transition-colors hover:bg-base-200/40"
                    >
                      <td className="whitespace-nowrap font-semibold text-base-content">
                        {f.name}
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="inline-flex items-center rounded-xl bg-primary/10 px-3 py-1 font-display text-sm font-bold text-primary">
                          ${f.amount.toLocaleString()}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-base-content/75">
                        <span className="inline-flex items-center gap-1.5">
                          <FiCalendar className="h-3.5 w-3.5 text-base-content/50" />
                          {new Date(f.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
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

      {/* Give Fund Modal */}
      <dialog ref={dialogRef} className="modal">
        <div className="modal-box max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <FiCreditCard className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-base-content">
                Give fund
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-base-content/70">
                Choose an amount below. You will be redirected to Stripe&apos;s
                secure checkout page.
              </p>
            </div>
          </div>

          <form onSubmit={startPayment} className="mt-5 space-y-4">
            <div
              className="grid grid-cols-4 gap-2"
              role="group"
              aria-label="Quick amounts"
            >
              {PRESETS.map((p) => {
                const active = amount === String(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmount(String(p))}
                    aria-pressed={active}
                    className={`rounded-xl border py-2.5 font-display text-sm font-bold transition-all ${
                      active
                        ? "border-primary bg-primary text-primary-content shadow-xs"
                        : "border-base-300 bg-base-100 text-base-content hover:border-primary/50 hover:bg-base-200/50"
                    }`}
                  >
                    ${p}
                  </button>
                );
              })}
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-base-content/80">
                Custom amount (USD)
              </span>
              <input
                type="number"
                min={1}
                max={10000}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="input input-bordered h-11 w-full rounded-2xl border-base-300/90 bg-base-200/35 text-sm transition-colors focus:border-primary focus:bg-base-100 focus:outline-none"
              />
            </label>

            <div className="modal-action mt-6 gap-2">
              <button
                type="button"
                className="btn btn-ghost btn-sm rounded-xl"
                onClick={() => dialogRef.current?.close()}
                disabled={paying}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-sm rounded-xl px-5"
                disabled={paying}
              >
                {paying ? "Redirecting..." : "Continue to payment"}
              </button>
            </div>
          </form>
        </div>
        <form
          method="dialog"
          className="modal-backdrop bg-black/40 backdrop-blur-[1px]"
        >
          <button aria-label="Close">close</button>
        </form>
      </dialog>
    </section>
  );
}

export default function FundingPage() {
  return (
    <RoleGuard>
      <Suspense fallback={<FundingSkeleton />}>
        <Content />
      </Suspense>
    </RoleGuard>
  );
}