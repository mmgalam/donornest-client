"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiEye,
  FiEyeOff,
  FiLock,
  FiLogIn,
  FiMail,
} from "react-icons/fi";
import { signIn } from "@/lib/auth-client";
import Logo from "@/components/layout/Logo";

const inputClass =
  "input input-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 pl-11 text-sm transition-colors focus:border-primary focus:outline-none";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);

    try {
      const { error } = await signIn.email({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
        callbackURL: "/dashboard",
      });

      if (error) {
        setLoading(false);
        return toast.error(error.message ?? "Invalid email or password.");
      }

      toast.success("Signed in successfully.");
    } catch {
      setLoading(false);
      toast.error("Something went wrong. Please try again.");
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

      <div className="relative w-full max-w-md space-y-5">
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
              Account Login
            </span>

            <h1 className="mt-3 font-display text-2xl font-bold text-base-content sm:text-3xl">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-base-content/65">
              Sign in with your email and password to access your dashboard.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-base-content/85">
                  Password
                </span>
                <div className="relative">
                  <FiLock className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Enter your password"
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

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary mt-2 h-11 w-full gap-2 rounded-2xl shadow-xs"
              >
                <FiLogIn className="h-4 w-4" />
                <span>{loading ? "Signing in..." : "Login"}</span>
              </button>
            </form>

            <p className="mt-6 border-t border-base-300/60 pt-5 text-center text-sm text-base-content/70">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary hover:underline"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
