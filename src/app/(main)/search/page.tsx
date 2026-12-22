"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiDownload,
  FiDroplet,
  FiMail,
  FiMapPin,
  FiRotateCcw,
  FiSearch,
  FiUsers,
} from "react-icons/fi";
import { BLOOD_GROUPS } from "@/lib/constants";
import { useLocation } from "@/hooks/useLocation";

const API = process.env.NEXT_PUBLIC_API_URL;

type Donor = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  bloodGroup: string;
  district: string;
  upazila: string;
};

type Result = { label: string; donors: Donor[] };

const selectClass =
  "select select-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none";

export default function SearchPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazila, setUpazila] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const { districts, upazilas } = useLocation(districtId);

  const hasFilters = Boolean(bloodGroup || districtId || upazila);

  const handleReset = () => {
    setBloodGroup("");
    setDistrictId("");
    setUpazila("");
    setResult(null);
  };

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bloodGroup) return toast.error("Please select a blood group.");

    const districtName = districts.find((d) => d.id === districtId)?.name ?? "";

    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/users/search`, {
        params: {
          bloodGroup,
          district: districtName || undefined,
          upazila: upazila || undefined,
        },
      });

      const place =
        [upazila, districtName].filter(Boolean).join(", ") ||
        "all over Bangladesh";
      setResult({
        label: `${bloodGroup} donors in ${place}`,
        donors: res.data.donors,
      });
    } catch {
      toast.error("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-10 lg:py-16">
      <div className="container-x space-y-8">
        {/* Editorial Header + Search Form */}
        <header className="no-print relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Donor Directory
                </span>
                <h1 className="section-title mt-3">Search donors</h1>
                <p className="mt-1.5 max-w-2xl text-sm text-base-content/65 sm:text-base">
                  Choose a blood group and optionally narrow results down by
                  district and upazila.
                </p>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading}
                  className="btn btn-ghost btn-sm h-10 gap-1.5 rounded-2xl px-4 text-base-content/75 hover:bg-base-200 hover:text-base-content whitespace-nowrap"
                >
                  <FiRotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <form
              onSubmit={handleSearch}
              className="mt-6 grid gap-4 border-t border-base-300/60 pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
            >
              <label className="block">
                <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-base-content/85">
                  <FiDroplet className="h-3.5 w-3.5 text-primary" />
                  <span>Blood group</span>
                </span>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  required
                  className={selectClass}
                >
                  <option value="" disabled>
                    Select blood group
                  </option>
                  {BLOOD_GROUPS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-base-content/85">
                  <FiMapPin className="h-3.5 w-3.5 text-base-content/60" />
                  <span>District</span>
                </span>
                <select
                  value={districtId}
                  onChange={(e) => {
                    setDistrictId(e.target.value);
                    setUpazila("");
                  }}
                  className={selectClass}
                >
                  <option value="">Any district</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                  Upazila
                </span>
                <select
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  disabled={!districtId}
                  className={selectClass}
                >
                  <option value="">Any upazila</option>
                  {upazilas.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary h-11 w-full gap-2 rounded-2xl px-6 whitespace-nowrap shadow-xs"
              >
                <FiSearch className="h-4 w-4" />
                <span>{loading ? "Searching..." : "Search"}</span>
              </button>
            </form>
          </div>
        </header>

        {/* Loading Skeleton */}
        {loading && (
          <div className="no-print grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="space-y-4 rounded-3xl border border-base-300/80 bg-base-100 p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="skeleton h-13 w-13 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-5 w-3/4 rounded-lg" />
                    <div className="skeleton h-3.5 w-16 rounded-md" />
                  </div>
                  <div className="skeleton h-12 w-12 shrink-0 rounded-2xl" />
                </div>
                <div className="space-y-2.5 border-t border-base-300/60 pt-4">
                  <div className="skeleton h-4 w-4/5 rounded-md" />
                  <div className="skeleton h-4 w-3/4 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ফলাফল: Search চাপার আগে কিছু দেখানো হয় না */}
        {!loading && result && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-base-content">
                  {result.label}
                </h2>
                <p className="mt-0.5 text-sm text-base-content/65">
                  {result.donors.length}{" "}
                  {result.donors.length === 1 ? "donor" : "donors"} found
                </p>
              </div>

              {result.donors.length > 0 && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="btn btn-outline btn-sm no-print h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:text-primary"
                >
                  <FiDownload className="h-4 w-4" />
                  <span>Download PDF</span>
                </button>
              )}
            </div>

            {result.donors.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100 p-12 text-center shadow-xs">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-base-200 text-base-content/55">
                  <FiUsers className="h-6 w-6" />
                </div>
                <p className="mt-4 font-display text-lg font-bold text-base-content">
                  No donors found
                </p>
                <p className="mt-1 text-sm text-base-content/65">
                  Try selecting a wider area or clearing the upazila/district
                  filter.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.donors.map((d) => (
                  <article
                    key={d._id}
                    className="flex h-full flex-col rounded-3xl border border-base-300/80 bg-base-100 p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md break-inside-avoid"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="avatar">
                        <div className="h-13 w-13 rounded-full ring-2 ring-primary/20 ring-offset-2 ring-offset-base-100">
                          {d.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={d.image}
                              alt={d.name}
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-primary font-display text-lg font-bold text-primary-content">
                              {d.name?.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-lg font-bold text-base-content">
                          {d.name}
                        </h3>
                        <p className="text-xs font-medium text-base-content/60">
                          Verified Donor
                        </p>
                      </div>

                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-base font-bold text-primary-content shadow-xs">
                        {d.bloodGroup}
                      </span>
                    </div>

                    <ul className="mt-5 space-y-2.5 border-t border-base-300/60 pt-4 text-sm text-base-content/80">
                      <li className="flex items-start gap-2.5">
                        <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>
                          {d.upazila}, {d.district}
                        </span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <FiMail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <a
                          href={`mailto:${d.email}`}
                          className="break-all transition-colors hover:text-primary"
                        >
                          {d.email}
                        </a>
                      </li>
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
