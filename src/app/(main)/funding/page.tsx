"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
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
        if (!ignore)
          setData({
            key,
            funds: res.data.funds,
            totalPages: res.data.totalPages,
          });
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Funding তালিকা আনা যায়নি");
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
      toast("Payment বাতিল করা হয়েছে");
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
        toast.error(errorMessage(err) ?? "Payment যাচাই করা যায়নি"),
      )
      .finally(() => router.replace("/funding"));
  }, [sessionId, canceled, router]);

  const startPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = Number(amount);

    if (!Number.isInteger(value) || value < 1 || value > 10000) {
      return toast.error("১ থেকে ১০,০০০ ডলারের মধ্যে একটি পূর্ণ সংখ্যা দিন");
    }

    setPaying(true);
    try {
      const res = await api.post("/api/funding/checkout", { amount: value });
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(errorMessage(err) ?? "Payment শুরু করা যায়নি");
      setPaying(false);
    }
  };

  const loading = data?.key !== key;
  const funds = data?.funds ?? [];

  return (
    <section className="py-12 lg:py-16">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="section-title">Funding</h1>
            <p className="section-sub">
              Contributions from our community help us run DonorNest and reach
              more people.
            </p>
          </div>
          <button
            onClick={() => dialogRef.current?.showModal()}
            className="btn btn-primary"
          >
            Give fund
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        ) : funds.length === 0 ? (
          <div className="mt-8 rounded-box border border-dashed border-base-300 p-12 text-center text-base-content/60">
            No funds yet. Be the first to contribute.
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-box border border-base-300 bg-base-100">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {funds.map((f) => (
                  <tr key={f._id}>
                    <td className="font-medium">{f.name}</td>
                    <td className="font-display font-bold text-primary">
                      $ {f.amount.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap">
                      {new Date(f.createdAt).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <Pagination
            page={page}
            totalPages={data?.totalPages ?? 1}
            onChange={setPage}
          />
        </div>
      </div>

      {/* Give fund মোডাল */}
      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <h3 className="font-display text-xl font-bold">Give fund</h3>
          <p className="mt-1 text-sm text-base-content/70">
            You will be taken to Stripe&apos;s secure payment page.
          </p>

          <form onSubmit={startPayment} className="mt-5 space-y-4">
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Quick amounts"
            >
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAmount(String(p))}
                  aria-pressed={amount === String(p)}
                  className={`btn btn-sm ${amount === String(p) ? "btn-primary" : "btn-outline"}`}
                >
                  $ {p}
                </button>
              ))}
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">
                Amount (USD)
              </span>
              <input
                type="number"
                min={1}
                max={10000}
                step={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="input input-bordered w-full"
              />
            </label>

            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => dialogRef.current?.close()}
                disabled={paying}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={paying}
              >
                {paying ? "Redirecting..." : "Continue to payment"}
              </button>
            </div>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button aria-label="Close">close</button>
        </form>
      </dialog>
    </section>
  );
}

export default function FundingPage() {
  return (
    <RoleGuard>
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        }
      >
        <Content />
      </Suspense>
    </RoleGuard>
  );
}
