"use client";
import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { FiDownload, FiMail, FiMapPin } from "react-icons/fi";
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

export default function SearchPage() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazila, setUpazila] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const { districts, upazilas } = useLocation(districtId);

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!bloodGroup) return toast.error("Blood group বাছাই করুন");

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
      toast.error("Search ব্যর্থ হয়েছে, আবার চেষ্টা করুন");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 lg:py-16">
      <div className="container-x">
        <div className="no-print">
          <h1 className="section-title">Search donors</h1>
          <p className="section-sub">
            Choose a blood group and, if you like, narrow it down to a district
            and upazila.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 grid gap-4 rounded-box border border-base-300 bg-base-100 p-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
          >
            <label className="block">
              <span className="mb-1 block text-sm font-medium">
                Blood group
              </span>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                required
                className="select select-bordered w-full"
              >
                <option value="" disabled>
                  Select
                </option>
                {BLOOD_GROUPS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">District</span>
              <select
                value={districtId}
                onChange={(e) => {
                  setDistrictId(e.target.value);
                  setUpazila("");
                }}
                className="select select-bordered w-full"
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
              <span className="mb-1 block text-sm font-medium">Upazila</span>
              <select
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                disabled={!districtId}
                className="select select-bordered w-full"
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
              className="btn btn-primary"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {/* ফলাফল: Search চাপার আগে কিছু দেখানো হয় না */}
        {result && (
          <div className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold">
                {result.label}{" "}
                <span className="text-base font-normal text-base-content/60">
                  ({result.donors.length} found)
                </span>
              </h2>

              {result.donors.length > 0 && (
                <button
                  onClick={() => window.print()}
                  className="btn btn-outline btn-sm no-print"
                >
                  <FiDownload className="h-4 w-4" />
                  Download PDF
                </button>
              )}
            </div>

            {result.donors.length === 0 ? (
              <div className="mt-6 rounded-box border border-dashed border-base-300 p-12 text-center text-base-content/60">
                No donors found for this search. Try a wider area.
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {result.donors.map((d) => (
                  <article
                    key={d._id}
                    className="flex h-full flex-col rounded-box border border-base-300 bg-base-100 p-5 break-inside-avoid"
                  >
                    <div className="flex items-center gap-4">
                      <div className="avatar">
                        <div className="h-14 w-14 rounded-full">
                          {d.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={d.image} alt={d.name} />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-primary text-white">
                              {d.name?.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-display text-lg font-bold">
                          {d.name}
                        </h3>
                        <p className="text-sm text-base-content/60">Donor</p>
                      </div>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary font-display text-lg font-bold text-white">
                        {d.bloodGroup}
                      </span>
                    </div>

                    <ul className="mt-4 space-y-2 text-sm">
                      <li className="flex items-start gap-2">
                        <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>
                          {d.upazila}, {d.district}
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <FiMail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <a
                          href={`mailto:${d.email}`}
                          className="break-all hover:text-primary"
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
