"use client";

import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { FiAlertCircle, FiDroplet, FiHeart, FiUsers } from "react-icons/fi";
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
    <div className="flex items-center gap-4 rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm sm:p-6">
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-display text-3xl font-bold text-base-content">
          {value}
        </p>
        <p className="mt-0.5 truncate text-sm text-base-content/65">{title}</p>
      </div>
    </div>
  );
}

export default function StatsCards() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let ignore = false;

    api
      .get("/api/stats")
      .then((res) => {
        if (!ignore) setStats(res.data);
      })
      .catch(() => {
        if (!ignore) setFailed(true);
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (failed) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2.5 rounded-2xl border border-error/30 bg-error/10 px-4 py-3 text-sm font-medium text-error"
      >
        <FiAlertCircle className="h-4 w-4 shrink-0" />
        <span>Failed to load statistics. Please try refreshing the page.</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-28 w-full rounded-3xl" />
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
        value={`$${stats.totalFunding.toLocaleString()}`}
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
