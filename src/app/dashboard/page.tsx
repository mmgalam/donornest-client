"use client";
import Link from "next/link";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDonationList } from "@/hooks/useDonationList";
import DonationTable from "@/components/dashboard/DonationTable";
import StatsCards from "@/components/dashboard/StatsCards";
import AdminCharts from "@/components/dashboard/AdminCharts";

// শুধু donor-এর জন্য। কোনো request না থাকলে পুরো অংশ লুকানো থাকে
function RecentRequests() {
  const { requests, loading, reload } = useDonationList(
    "/api/donations/my",
    1,
    "",
    3,
  );

  if (loading && requests.length === 0) {
    return <span className="loading loading-spinner text-primary" />;
  }
  if (requests.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="font-display text-xl font-bold">
        My recent donation requests
      </h2>
      <DonationTable requests={requests} onChanged={reload} />
      <Link
        href="/dashboard/my-donation-requests"
        className="btn btn-primary btn-sm"
      >
        View my all request
      </Link>
    </section>
  );
}

export default function DashboardHome() {
  const { user, role, status } = useCurrentUser();

  return (
    <div className="space-y-6">
      {status === "blocked" && (
        <div role="alert" className="alert alert-error text-white">
          <span>
            আপনার account blocked করা হয়েছে। আপনি donation request তৈরি করতে
            পারবেন না।
          </span>
        </div>
      )}

      <div className="rounded-box border border-base-300 bg-base-100 p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          Welcome back, {user?.name}
        </h1>
        <p className="mt-2 text-base-content/70">
          You are signed in as{" "}
          <span className="font-semibold capitalize">{role}</span>.
        </p>
      </div>

      {role === "donor" && <RecentRequests />}
      {(role === "admin" || role === "volunteer") && (
        <>
          <StatsCards />
          <AdminCharts />
        </>
      )}
    </div>
  );
}
