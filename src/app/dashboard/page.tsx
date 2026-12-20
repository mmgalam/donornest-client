"use client";
import { useCurrentUser } from "@/hooks/useCurrentUser";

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

      <p className="text-sm text-base-content/60">
        আপনার request ও পরিসংখ্যান এখানে দেখা যাবে (পরের ধাপগুলোতে যোগ হবে)।
      </p>
    </div>
  );
}
