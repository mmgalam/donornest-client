"use client";
import { useCallback, useEffect, useState } from "react";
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

const EMPTY: FormState = {
  name: "",
  bloodGroup: "",
  districtId: "",
  upazila: "",
};

export default function ProfilePage() {
  const { data: session, refetch } = useSession();
  const user = session?.user;

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [file, setFile] = useState<File | null>(null);

  const { districts, upazilas } = useLocation(form.districtId);

  // database-এর তথ্য দিয়ে ফর্ম ভরা (district-এর নাম থেকে id খুঁজে)
  const resetForm = useCallback(() => {
    if (!user) return;
    const districtId =
      districts.find((d) => d.name === user.district)?.id ?? "";
    setForm({
      name: user.name ?? "",
      bloodGroup: user.bloodGroup ?? "",
      districtId,
      upazila: user.upazila ?? "",
    });
    setFile(null);
  }, [user, districts]);

  useEffect(() => {
    if (!editing) resetForm();
  }, [editing, resetForm]);

  const handleCancel = () => {
    resetForm();
    setEditing(false);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    const districtName = districts.find((d) => d.id === form.districtId)?.name;
    if (!districtName || !form.upazila) {
      return toast.error("District ও Upazila বাছাই করুন");
    }

    setSaving(true);
    try {
      const image = file ? await uploadImage(file) : user.image;

      await api.patch("/api/users/me", {
        name: form.name,
        image,
        bloodGroup: form.bloodGroup,
        district: districtName,
        upazila: form.upazila,
      });

      await refetch();
      toast.success("Profile আপডেট হয়েছে");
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

  const previewUrl = file ? URL.createObjectURL(file) : user.image;

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="rounded-box border border-base-300 bg-base-100 p-5 sm:p-8">
        {/* উপরে: অবস্থান অনুযায়ী Edit বাটন */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="section-title">My Profile</h1>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="btn btn-primary btn-sm"
            >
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
              <span className="badge badge-primary badge-outline capitalize">
                {user.role}
              </span>
              <span
                className={`badge capitalize ${user.status === "active" ? "badge-success" : "badge-error"} text-white`}
              >
                {user.status}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-8">
          <fieldset disabled={!editing || saving} className="space-y-4">
            {editing && (
              <label className="form-control block">
                <span className="mb-1 block text-sm font-medium">
                  Change avatar
                </span>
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
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="input input-bordered w-full"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">
                Email (cannot be changed)
              </span>
              <input
                value={user.email}
                disabled
                readOnly
                className="input input-bordered w-full"
              />
            </label>

            <label className="block">
              <span className="mb-1 block text-sm font-medium">
                Blood group
              </span>
              <select
                value={form.bloodGroup}
                onChange={(e) =>
                  setForm({ ...form, bloodGroup: e.target.value })
                }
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

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-sm font-medium">District</span>
                <select
                  value={form.districtId}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      districtId: e.target.value,
                      upazila: "",
                    })
                  }
                  required
                  className="select select-bordered w-full"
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
                <span className="mb-1 block text-sm font-medium">Upazila</span>
                <select
                  value={form.upazila}
                  onChange={(e) =>
                    setForm({ ...form, upazila: e.target.value })
                  }
                  required
                  disabled={!form.districtId}
                  className="select select-bordered w-full"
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
          </fieldset>

          {/* Save বাটন শুধু edit অবস্থায় */}
          {editing && (
            <div className="mt-6 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="btn btn-primary"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="btn btn-ghost"
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
