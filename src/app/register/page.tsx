"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { signUp } from "@/lib/auth-client";
import { useLocation } from "@/hooks/useLocation";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function RegisterPage() {
  const router = useRouter();
  const [districtId, setDistrictId] = useState("");
  const [loading, setLoading] = useState(false);
  const { districts, upazilas } = useLocation(districtId);

  const uploadAvatar = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_KEY}`,
      { method: "POST", body: formData },
    );
    const data = await res.json();
    if (!data.success) throw new Error("Avatar আপলোড ব্যর্থ");
    return data.data.url;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const password = String(form.get("password"));
    const confirm = String(form.get("confirm_password"));
    if (password !== confirm) return toast.error("Password দুটি মিলছে না");

    const avatarFile = form.get("avatar") as File;
    if (!avatarFile || avatarFile.size === 0) return toast.error("Avatar দিন");

    const districtName = districts.find((d) => d.id === districtId)?.name ?? "";

    setLoading(true);
    try {
      const image = await uploadAvatar(avatarFile);

      const { error } = await signUp.email({
        name: String(form.get("name")),
        email: String(form.get("email")),
        password,
        image,
        bloodGroup: String(form.get("bloodGroup")),
        district: districtName,
        upazila: String(form.get("upazila")),
      });

      if (error) {
        toast.error(error.message ?? "Registration ব্যর্থ");
      } else {
        toast.success("Registration সফল!");
        router.push("/dashboard");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "কিছু ভুল হয়েছে");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="card w-full max-w-lg bg-base-100 shadow-xl p-6 space-y-3"
      >
        <h1 className="text-3xl font-bold text-center text-primary">
          Join DonorNest 🩸
        </h1>

        <input
          name="name"
          required
          placeholder="Full name"
          className="input input-bordered w-full"
        />
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="input input-bordered w-full"
        />
        <input
          name="avatar"
          type="file"
          accept="image/*"
          required
          className="file-input file-input-bordered w-full"
        />

        <select
          name="bloodGroup"
          required
          defaultValue=""
          className="select select-bordered w-full"
        >
          <option value="" disabled>
            Blood group
          </option>
          {BLOOD_GROUPS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            required
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="select select-bordered w-full"
          >
            <option value="" disabled>
              District
            </option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            name="upazila"
            required
            defaultValue=""
            disabled={!districtId}
            className="select select-bordered w-full"
          >
            <option value="" disabled>
              Upazila
            </option>
            {upazilas.map((u) => (
              <option key={u.id} value={u.name}>
                {u.name}
              </option>
            ))}
          </select>
        </div>

        <input
          name="password"
          type="password"
          minLength={6}
          required
          placeholder="Password"
          className="input input-bordered w-full"
        />
        <input
          name="confirm_password"
          type="password"
          minLength={6}
          required
          placeholder="Confirm password"
          className="input input-bordered w-full"
        />

        <button
          disabled={loading}
          className="btn btn-primary w-full text-white"
        >
          {loading ? "অপেক্ষা করুন..." : "Register"}
        </button>

        <p className="text-center text-sm">
          আগে থেকেই account আছে?{" "}
          <Link href="/login" className="link link-primary">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
