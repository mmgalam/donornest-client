"use client";

import Link from "next/link";
import { FiArrowRight, FiPlusCircle, FiAlertTriangle } from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDonationList } from "@/hooks/useDonationList";
import DonationTable from "@/components/dashboard/DonationTable";
import StatsCards from "@/components/dashboard/StatsCards";
import AdminCharts from "@/components/dashboard/AdminCharts";

// শুধু donor-এর জন্য। কোনো request না থাকলে পুরো অংশ লুকানো থাকে
function RecentRequests({ disabled }: { disabled: boolean }) {
  const { requests, loading, reload } = useDonationList(
    "/api/donations/my",
    1,
    "",
    3,
  );

  if (loading && requests.length === 0) {
    return (
      <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6">
        <div className="skeleton h-7 w-56 rounded-xl" />
        <div className="skeleton h-14 w-full rounded-2xl" />
        <div className="skeleton h-14 w-full rounded-2xl" />
      </div>
    );
  }
  if (requests.length === 0) return null;

  return (
    <section className="space-y-4" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-base-content">
            My recent donation requests
          </h2>
          <p className="text-xs text-base-content/60">
            Latest 3 requests from your account
          </p>
        </div>
        <Link
          href="/dashboard/my-donation-requests"
          className="btn btn-outline btn-sm gap-1.5 rounded-xl border-base-300 whitespace-nowrap hover:border-primary/40 hover:text-primary"
        >
          <span>View my all request</span>
          <FiArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className={loading ? "opacity-60 transition-opacity" : ""}>
        <DonationTable
          requests={requests}
          onChanged={reload}
          can={{ edit: !disabled, delete: !disabled, status: true }}
        />
      </div>
    </section>
  );
}

export default function DashboardHome() {
  const { user, role, status } = useCurrentUser();
  const isBlocked = status === "blocked";

  return (
    <div className="space-y-6">
      {isBlocked && (
        <div
          role="alert"
          className="alert alert-error rounded-2xl text-white shadow-xs"
        >
          <FiAlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Your account has been blocked. You cannot create or edit donation
            requests.
          </span>
        </div>
      )}

      <section className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
        <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

        <div className="flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Dashboard overview
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold text-base-content sm:text-3xl">
              Welcome back, {user?.name || "Member"}
            </h1>
            <p className="mt-1.5 text-sm text-base-content/70">
              You are signed in as{" "}
              <span className="font-semibold capitalize text-base-content">
                {role ?? "donor"}
              </span>
              .
            </p>
          </div>

          {role === "donor" && !isBlocked && (
            <Link
              href="/dashboard/create-donation-request"
              className="btn btn-primary gap-2 rounded-2xl px-5 whitespace-nowrap shadow-xs"
            >
              <FiPlusCircle className="h-4 w-4" />
              <span>Create request</span>
            </Link>
          )}
        </div>
      </section>

      {role === "donor" && <RecentRequests disabled={isBlocked} />}
      {(role === "admin" || role === "volunteer") && (
        <>
          <StatsCards />
          <AdminCharts />
        </>
      )}
    </div>
  );
}