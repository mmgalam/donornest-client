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
        if (!ignore) {
          setData({
            period,
            series: Array.isArray(res.data?.series) ? res.data.series : [],
            byStatus: res.data?.byStatus ?? {},
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Failed to load chart data.");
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

  const totalByStatus = pieData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="grid gap-5 xl:grid-cols-3">
      {/* সময় অনুযায়ী request */}
      <section className="rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs sm:p-6 xl:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-base-content">
              Donation requests
            </h2>
            <p className="mt-0.5 text-sm text-base-content/65">
              <span className="font-semibold text-base-content">{total}</span>{" "}
              requests in the {current.hint}
            </p>
          </div>

          <div
            className="join rounded-2xl border border-base-300/80 bg-base-200/50 p-1"
            role="group"
            aria-label="Chart period"
          >
            {PERIODS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPeriod(p.value)}
                aria-pressed={period === p.value}
                className={`join-item btn btn-sm rounded-xl border-0 whitespace-nowrap ${
                  period === p.value
                    ? "btn-primary shadow-xs"
                    : "btn-ghost text-base-content/75 hover:bg-base-200/80"
                }`}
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
            <div className="skeleton h-full w-full rounded-2xl" />
          ) : series.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-base-300 text-sm text-base-content/60">
              No chart data for this period.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={series}
                margin={{ top: 10, right: 10, left: -14, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e3e6ec"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={{ stroke: "#e3e6ec" }}
                  tickLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(179, 18, 47, 0.08)" }}
                  contentStyle={{
                    borderRadius: "14px",
                    borderColor: "#e3e6ec",
                    boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)",
                  }}
                  formatter={(value) => [value, "Requests"]}
                />
                <Bar
                  dataKey="count"
                  fill="#b3122f"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* status অনুযায়ী ভাগ */}
      <section className="rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs sm:p-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-base-content">
              Requests by status
            </h2>
            <p className="mt-0.5 text-sm text-base-content/65">All time</p>
          </div>
          {!loading && totalByStatus > 0 && (
            <span className="badge badge-ghost font-medium">
              {totalByStatus} total
            </span>
          )}
        </div>

        <div
          className="relative mt-5 h-72"
          role="img"
          aria-label="Donut chart of donation requests by status"
        >
          {loading ? (
            <div className="skeleton h-full w-full rounded-2xl" />
          ) : pieData.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-base-300 text-sm text-base-content/60">
              No requests yet.
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] ?? "#6b7280"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      borderColor: "#e3e6ec",
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex -translate-y-4 flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-base-content">
                  {totalByStatus}
                </span>
                <span className="text-[11px] uppercase tracking-wider text-base-content/55">
                  Total
                </span>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
