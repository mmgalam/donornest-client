"use client";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { FiDroplet, FiHeart, FiUsers } from "react-icons/fi";
import { api } from "@/lib/api";

type Stats = {
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
};

function Card({
  Icon,
  value,
  title,
}: {
  Icon: IconType;
  value: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-box border border-base-300 bg-base-100 p-5 sm:p-6">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-3xl font-bold">{value}</p>
        <p className="text-sm text-base-content/70">{title}</p>
      </div>
    </div>
  );
}

export default function StatsCards() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api
      .get("/api/stats")
      .then((res) => setStats(res.data))
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return <p className="text-sm text-error">পরিসংখ্যান আনা যায়নি।</p>;
  }

  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-28 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card
        Icon={FiUsers}
        value={stats.totalDonors.toLocaleString()}
        title="Total donors"
      />
      <Card
        Icon={FiHeart}
        value={`৳ ${stats.totalFunding.toLocaleString()}`}
        title="Total funding"
      />
      <Card
        Icon={FiDroplet}
        value={stats.totalRequests.toLocaleString()}
        title="Total blood donation requests"
      />
    </div>
  );
}
