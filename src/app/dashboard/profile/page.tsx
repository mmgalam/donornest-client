"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import {
  FiCamera,
  FiCheck,
  FiDroplet,
  FiEdit2,
  FiMail,
  FiMapPin,
  FiUser,
  FiX,
} from "react-icons/fi";
import { useSession } from "@/lib/auth-client";
import { api } from "@/lib/api";
import { uploadImage } from "@/lib/imgbb";
import { BLOOD_GROUPS } from "@/lib/constants";
import { useLocation } from "@/hooks/useLocation";

type FormState = {
  name: string;
  bloodGroup: string;
  districtId: string;
  upazila: string;
};

const fieldClass =
  "h-11 w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:bg-base-200/70 disabled:text-base-content/75";

export default function ProfilePage() {
  const { data: session, refetch } = useSession();
  const user = session?.user;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<FormState>({
    name: "",
    bloodGroup: "",
    districtId: "",
    upazila: "",
  });
  const [file, setFile] = useState<File | null>(null);

  // দেখার অবস্থার মান: সরাসরি user থেকে নেওয়া হয়
  const savedDistrictName = user?.district ?? "";
  const { districts: allDistricts } = useLocation("");
  const savedDistrictId =
    allDistricts.find((d) => d.name === savedDistrictName)?.id ?? "";

  const saved: FormState = {
    name: user?.name ?? "",
    bloodGroup: user?.bloodGroup ?? "",
    districtId: savedDistrictId,
    upazila: user?.upazila ?? "",
  };

  // edit করার সময় draft, নইলে saved মান দেখানো হবে
  const values = editing ? draft : saved;
  const { districts, upazilas } = useLocation(values.districtId);

  const filePreview = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );

  // ফাইল প্রিভিউ মেমরি লিক এড়াতে cleanup
  useEffect(() => {
    if (!filePreview) return;
    return () => URL.revokeObjectURL(filePreview);
  }, [filePreview]);

  const previewUrl = filePreview ?? user?.image ?? null;

  const startEdit = () => {
    setDraft(saved);
    setFile(null);
    setEditing(true);
  };

  const cancelEdit = () => {
    setFile(null);
    setEditing(false);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    const districtName = districts.find((d) => d.id === draft.districtId)?.name;
    if (!districtName || !draft.upazila) {
      return toast.error("Please select both district and upazila.");
    }

    setSaving(true);
    try {
      const image = file ? await uploadImage(file) : user.image;

      await api.patch("/api/users/me", {
        name: draft.name,
        image,
        bloodGroup: draft.bloodGroup,
        district: districtName,
        upazila: draft.upazila,
      });

      await refetch();
      toast.success("Profile updated successfully.");
      setFile(null);
      setEditing(false);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : err instanceof Error
          ? err.message
          : null;
      toast.error(message ?? "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <div className="flex items-center gap-5 rounded-3xl border border-base-300/80 bg-base-100 p-6 sm:p-8">
          <div className="skeleton h-20 w-20 shrink-0 rounded-full" />
          <div className="space-y-2.5">
            <div className="skeleton h-6 w-32 rounded-full" />
            <div className="skeleton h-7 w-52 rounded-xl" />
            <div className="skeleton h-4 w-44 rounded-lg" />
          </div>
        </div>
        <div className="space-y-4 rounded-3xl border border-base-300/80 bg-base-100 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="skeleton h-12 w-full rounded-2xl" />
            <div className="skeleton h-12 w-full rounded-2xl" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="skeleton h-12 w-full rounded-2xl" />
            <div className="skeleton h-12 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Editorial Profile Header */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
        <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

        <div className="flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <div className="avatar">
              <div className="h-20 w-20 rounded-full ring-2 ring-primary/70 ring-offset-2 ring-offset-base-100">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewUrl}
                    alt={user.name || "User avatar"}
                    className="object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-primary font-display text-2xl font-bold text-primary-content">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </span>
                )}
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                My Profile
              </span>
              <h1 className="mt-2 font-display text-2xl font-bold text-base-content sm:text-3xl">
                {user.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="badge badge-primary badge-soft capitalize">
                  {user.role ?? "donor"}
                </span>
                <span
                  className={`badge badge-soft capitalize ${
                    user.status === "active" ? "badge-success" : "badge-error"
                  }`}
                >
                  {user.status ?? "active"}
                </span>
                {user.bloodGroup && (
                  <span className="badge badge-outline badge-primary font-display font-bold">
                    {user.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          </div>

          {!editing ? (
            <button
              type="button"
              onClick={startEdit}
              className="btn btn-primary h-10 gap-2 rounded-2xl px-5 whitespace-nowrap shadow-xs"
            >
              <FiEdit2 className="h-4 w-4" />
              <span>Edit profile</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/8 px-3.5 py-1.5 text-xs font-semibold text-primary">
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              Editing mode
            </span>
          )}
        </div>
      </section>

      {/* Profile Form Card */}
      <section className="rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs sm:p-8">
        <form onSubmit={handleSave} className="space-y-6">
          <fieldset disabled={!editing || saving} className="space-y-6">
            {/* Avatar Upload (Visible in Edit Mode) */}
            {editing && (
              <div className="rounded-2xl border border-base-300/75 bg-base-200/40 p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-base-content/60">
                  <FiCamera className="h-3.5 w-3.5 text-primary" />
                  <span>Profile photo</span>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                    Change avatar
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="file-input file-input-bordered h-11 w-full rounded-2xl border-base-300/90 bg-base-100 text-sm"
                  />
                </label>
              </div>
            )}

            {/* Account Information */}
            <div className="space-y-4 rounded-2xl border border-base-300/75 bg-base-100 p-4 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-base-content">
                <FiUser className="h-4 w-4 text-primary" />
                <span>Account information</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">Name</span>
                  <input
                    value={values.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                    required
                    className={`input input-bordered ${fieldClass}`}
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-base-content/80">
                    <FiMail className="h-3.5 w-3.5 text-base-content/55" />
                    <span>Email (cannot be changed)</span>
                  </span>
                  <input
                    value={user.email}
                    disabled
                    readOnly
                    className="input input-bordered h-11 w-full cursor-not-allowed rounded-2xl border-base-300/80 bg-base-200/75 text-sm text-base-content/70"
                  />
                </label>
              </div>
            </div>

            {/* Blood Group & Location */}
            <div className="space-y-4 rounded-2xl border border-base-300/75 bg-base-100 p-4 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-base-content">
                <FiMapPin className="h-4 w-4 text-primary" />
                <span>Blood group &amp; address</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium">
                    <FiDroplet className="h-3.5 w-3.5 text-primary" />
                    <span>Blood group</span>
                  </span>
                  <select
                    value={values.bloodGroup}
                    onChange={(e) =>
                      setDraft({ ...draft, bloodGroup: e.target.value })
                    }
                    required
                    className={`select select-bordered ${fieldClass}`}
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
                  <span className="mb-1.5 block text-sm font-medium">
                    District
                  </span>
                  <select
                    value={values.districtId}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        districtId: e.target.value,
                        upazila: "",
                      })
                    }
                    required
                    className={`select select-bordered ${fieldClass}`}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    {districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium">
                    Upazila
                  </span>
                  <select
                    value={values.upazila}
                    onChange={(e) =>
                      setDraft({ ...draft, upazila: e.target.value })
                    }
                    required
                    disabled={!editing || saving || !values.districtId}
                    className={`select select-bordered ${fieldClass}`}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    {upazilas.map((u) => (
                      <option key={u.id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </fieldset>

          {editing && (
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-base-300/60 pt-5">
              <button
                type="button"
                onClick={cancelEdit}
                disabled={saving}
                className="btn btn-ghost h-11 gap-1.5 rounded-2xl px-5"
              >
                <FiX className="h-4 w-4" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary h-11 gap-2 rounded-2xl px-6 shadow-xs"
              >
                <FiCheck className="h-4 w-4" />
                <span>{saving ? "Saving..." : "Save changes"}</span>
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}