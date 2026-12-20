"use client";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { FiEdit2 } from "react-icons/fi";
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

  // দেখার অবস্থার মান: সরাসরি user থেকে নেওয়া হয়, তাই state বা effect লাগে না
  const savedDistrictName = user?.district ?? "";
  const { districts: allDistricts } = useLocation("");
  const savedDistrictId = allDistricts.find((d) => d.name === savedDistrictName)?.id ?? "";

  const saved: FormState = {
    name: user?.name ?? "",
    bloodGroup: user?.bloodGroup ?? "",
    districtId: savedDistrictId,
    upazila: user?.upazila ?? "",
  };

  // edit করার সময় draft, নইলে saved মান দেখানো হবে
  const values = editing ? draft : saved;
  const { districts, upazilas } = useLocation(values.districtId);

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : user?.image ?? null),
    [file, user?.image]
  );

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
      return toast.error("District ও Upazila বাছাই করুন");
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
      toast.success("Profile আপডেট হয়েছে");
      setFile(null);
      setEditing(false);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : err instanceof Error
        ? err.message
        : null;
      toast.error(message ?? "আপডেট ব্যর্থ হয়েছে");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-box border border-base-300 bg-base-100 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="section-title">My Profile</h1>
          {!editing && (
            <button type="button" onClick={startEdit} className="btn btn-primary btn-sm">
              <FiEdit2 className="h-4 w-4" />
              Edit
            </button>
          )}
        </div>

        <div className="mt-6 flex items-center gap-4">
          <div className="avatar">
            <div className="h-20 w-20 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-base-100">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt={user.name} />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-primary text-2xl text-white">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>
          <div>
            <p className="font-display text-xl font-bold">{user.name}</p>
            <div className="mt-1 flex gap-2">
              <span className="badge badge-primary badge-outline capitalize">{user.role}</span>
              <span
                className={`badge capitalize text-white ${
                  user.status === "active" ? "badge-success" : "badge-error"
                }`}
              >
                {user.status}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-8">
          <fieldset disabled={!editing || saving} className="space-y-4">
            {editing && (
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Change avatar</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="file-input file-input-bordered w-full"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1 block text-sm font-medium">Name</span>
              <input
                value={values.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                required
                className="input input-bordered w-full"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">Email (cannot be changed)</span>
              <input value={user.email} disabled readOnly className="input input-bordered w-full" />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">Blood group</span>
              <select
                value={values.bloodGroup}
                onChange={(e) => setDraft({ ...draft, bloodGroup: e.target.value })}
                required
                className="select select-bordered w-full"
              >
                <option value="" disabled>Select</option>
                {BLOOD_GROUPS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">District</span>
                <select
                  value={values.districtId}
                  onChange={(e) => setDraft({ ...draft, districtId: e.target.value, upazila: "" })}
                  required
                  className="select select-bordered w-full"
                >
                  <option value="" disabled>Select</option>
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-sm font-medium">Upazila</span>
                <select
                  value={values.upazila}
                  onChange={(e) => setDraft({ ...draft, upazila: e.target.value })}
                  required
                  disabled={!values.districtId}
                  className="select select-bordered w-full"
                >
                  <option value="" disabled>Select</option>
                  {upazilas.map((u) => (
                    <option key={u.id} value={u.name}>{u.name}</option>
                  ))}
                </select>
              </label>
            </div>
          </fieldset>

          {editing && (
            <div className="mt-6 flex gap-3">
              <button type="submit" disabled={saving} className="btn btn-primary">
                {saving ? "Saving..." : "Save changes"}
              </button>
              <button type="button" onClick={cancelEdit} disabled={saving} className="btn btn-ghost">
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}