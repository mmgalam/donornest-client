"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiCamera,
  FiDroplet,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiMapPin,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { signUp } from "@/lib/auth-client";
import { useLocation } from "@/hooks/useLocation";
import { BLOOD_GROUPS } from "@/lib/constants";
import Logo from "@/components/layout/Logo";

const inputClass =
  "input input-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 pl-11 text-sm transition-colors focus:border-primary focus:outline-none";

const selectClass =
  "select select-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none";

export default function RegisterPage() {
  const router = useRouter();
  const [districtId, setDistrictId] = useState("");
  const [upazila, setUpazila] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const { districts, upazilas } = useLocation(districtId);

  const avatarPreview = useMemo(
    () => (avatarFile ? URL.createObjectURL(avatarFile) : null),
    [avatarFile],
  );

  useEffect(() => {
    if (!avatarPreview) return;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  const uploadAvatar = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_KEY}`,
      { method: "POST", body: formData },
    );
    const data = await res.json();
    if (!data.success) throw new Error("Failed to upload avatar image.");
    return data.data.url;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const password = String(form.get("password"));
    const confirm = String(form.get("confirm_password"));
    if (password !== confirm) {
      return toast.error("Passwords do not match.");
    }

    if (!avatarFile || avatarFile.size === 0) {
      return toast.error("Please select an avatar image.");
    }

    const districtName = districts.find((d) => d.id === districtId)?.name ?? "";
    if (!districtName || !upazila) {
      return toast.error("Please select both district and upazila.");
    }

    setLoading(true);
    try {
      const image = await uploadAvatar(avatarFile);

      const { error } = await signUp.email({
        name: String(form.get("name")).trim(),
        email: String(form.get("email")).trim(),
        password,
        image,
        bloodGroup: String(form.get("bloodGroup")),
        district: districtName,
        upazila,
      });

      if (error) {
        toast.error(error.message ?? "Registration failed. Please try again.");
      } else {
        toast.success("Account created successfully!");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-base-200/60 px-4 py-12">
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-0 h-80 w-80 rounded-full bg-primary/8 blur-3xl"
      />

      <div className="relative w-full max-w-xl space-y-5">
        {/* Top Bar: Logo + Back Home */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center rounded-xl transition-opacity hover:opacity-90"
          >
            <Logo />
          </Link>
          <Link
            href="/"
            className="btn btn-ghost btn-sm gap-1.5 rounded-xl text-base-content/70 hover:bg-base-100 hover:text-base-content"
          >
            <FiArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
        </div>

        {/* Main Card */}
        <div className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-lg shadow-base-300/30">
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <div className="p-6 sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Donor Registration
            </span>

            <h1 className="mt-3 font-display text-2xl font-bold text-base-content sm:text-3xl">
              Join DonorNest
            </h1>
            <p className="mt-1.5 text-sm text-base-content/65">
              Create your donor account to respond to nearby blood requests.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {/* Name & Email */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                    Full name
                  </span>
                  <div className="relative">
                    <FiUser className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
                    <input
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Your full name"
                      className={inputClass}
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                    Email address
                  </span>
                  <div className="relative">
                    <FiMail className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                </label>
              </div>

              {/* Avatar Upload + Live Preview */}
              <div className="rounded-2xl border border-base-300/75 bg-base-200/35 p-4">
                <div className="flex items-center gap-4">
                  <div className="avatar shrink-0">
                    <div className="h-14 w-14 rounded-full bg-base-100 ring-2 ring-primary/30 ring-offset-2 ring-offset-base-100">
                      {avatarPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatarPreview}
                          alt="Avatar preview"
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-base-content/40">
                          <FiCamera className="h-5 w-5" />
                        </span>
                      )}
                    </div>
                  </div>

                  <label className="min-w-0 flex-1">
                    <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                      Profile avatar
                    </span>
                    <input
                      name="avatar"
                      type="file"
                      accept="image/*"
                      required
                      onChange={(e) =>
                        setAvatarFile(e.target.files?.[0] ?? null)
                      }
                      className="file-input file-input-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 text-sm"
                    />
                  </label>
                </div>
              </div>

              {/* Blood Group, District & Upazila */}
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-base-content/85">
                    <FiDroplet className="h-3.5 w-3.5 text-primary" />
                    <span>Blood group</span>
                  </span>
                  <select
                    name="bloodGroup"
                    required
                    defaultValue=""
                    className={selectClass}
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
                  <span className="mb-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-base-content/85">
                    <FiMapPin className="h-3.5 w-3.5 text-base-content/60" />
                    <span>District</span>
                  </span>
                  <select
                    required
                    value={districtId}
                    onChange={(e) => {
                      setDistrictId(e.target.value);
                      setUpazila("");
                    }}
                    className={selectClass}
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
                  <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                    Upazila
                  </span>
                  <select
                    name="upazila"
                    required
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    disabled={!districtId}
                    className={selectClass}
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

              {/* Password & Confirm Password */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                    Password
                  </span>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={6}
                      required
                      placeholder="Min. 6 characters"
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-base-content/55 transition-colors hover:bg-base-200 hover:text-base-content"
                    >
                      {showPassword ? (
                        <FiEyeOff className="h-4 w-4" />
                      ) : (
                        <FiEye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                    Confirm password
                  </span>
                  <div className="relative">
                    <FiLock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
                    <input
                      name="confirm_password"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={6}
                      required
                      placeholder="Re-enter password"
                      className={`${inputClass} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      aria-label={
                        showConfirm
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-base-content/55 transition-colors hover:bg-base-200 hover:text-base-content"
                    >
                      {showConfirm ? (
                        <FiEyeOff className="h-4 w-4" />
                      ) : (
                        <FiEye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary mt-2 h-11 w-full gap-2 rounded-2xl shadow-xs"
              >
                <FiUserPlus className="h-4 w-4" />
                <span>{loading ? "Creating account..." : "Register"}</span>
              </button>
            </form>

            <p className="mt-6 border-t border-base-300/60 pt-5 text-center text-sm text-base-content/70">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}