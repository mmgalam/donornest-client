"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/lib/api";

type Period = "daily" | "weekly" | "monthly";
type Point = { label: string; count: number };
type ChartData = {
  period: Period;
  series: Point[];
  byStatus: Record<string, number>;
};

const PERIODS: { value: Period; label: string; hint: string }[] = [
  { value: "daily", label: "Daily", hint: "last 14 days" },
  { value: "weekly", label: "Weekly", hint: "last 12 weeks" },
  { value: "monthly", label: "Monthly", hint: "last 12 months" },
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#d97706",
  inprogress: "#2563eb",
  done: "#15803d",
  canceled: "#dc2626",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

export default function AdminCharts() {
  const [period, setPeriod] = useState<Period>("daily");
  const [data, setData] = useState<ChartData | null>(null);

  useEffect(() => {
    let ignore = false;

    api
      .get("/api/stats/charts", { params: { period } })
      .then((res) => {
        if (!ignore)
          setData({
            period,
            series: res.data.series,
            byStatus: res.data.byStatus,
          });
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Chart-এর ডেটা আনা যায়নি");
          setData({ period, series: [], byStatus: {} });
        }
      });

    return () => {
      ignore = true;
    };
  }, [period]);

  const loading = data?.period !== period;
  const series = data?.series ?? [];
  const total = series.reduce((sum, p) => sum + p.count, 0);
  const current = PERIODS.find((p) => p.value === period)!;

  const pieData = Object.entries(data?.byStatus ?? {})
    .filter(([, count]) => count > 0)
    .map(([status, count]) => ({
      name: STATUS_LABELS[status] ?? status,
      status,
      value: count,
    }));

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      {/* সময় অনুযায়ী request */}
      <section className="rounded-box border border-base-300 bg-base-100 p-5 xl:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold">
              Donation requests
            </h2>
            <p className="text-sm text-base-content/60">
              {total} requests in the {current.hint}
            </p>
          </div>

          <div className="join" role="group" aria-label="Chart period">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                aria-pressed={period === p.value}
                className={`join-item btn btn-sm ${period === p.value ? "btn-primary" : ""}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="mt-5 h-72"
          role="img"
          aria-label={`Bar chart of donation requests, ${current.hint}`}
        >
          {loading ? (
            <div className="skeleton h-full w-full" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={series}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e3e6ec"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: "rgba(179, 18, 47, 0.08)" }}
                  formatter={(value) => [value, "Requests"]}
                />
                <Bar dataKey="count" fill="#b3122f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* status অনুযায়ী ভাগ */}
      <section className="rounded-box border border-base-300 bg-base-100 p-5">
        <h2 className="font-display text-xl font-bold">Requests by status</h2>
        <p className="text-sm text-base-content/60">All time</p>

        <div
          className="mt-5 h-72"
          role="img"
          aria-label="Donut chart of donation requests by status"
        >
          {loading ? (
            <div className="skeleton h-full w-full" />
          ) : pieData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-base-content/60">
              No requests yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_COLORS[entry.status] ?? "#6b7280"}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </div>
  );
}
