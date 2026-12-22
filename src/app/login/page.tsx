"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { signIn } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);

    const { error } = await signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    setLoading(false);
    if (error) return toast.error(error.message ?? "Login ব্যর্থ");

    toast.success("Login সফল!");
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <form
        onSubmit={handleSubmit}
        className="card w-full max-w-md bg-base-100 shadow-xl p-6 space-y-3"
      >
        <h1 className="text-3xl font-bold text-center text-primary">
          Welcome Back 🩸
        </h1>
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          className="input input-bordered w-full"
        />
        <input
          name="password"
          type="password"
          required
          placeholder="Password"
          className="input input-bordered w-full"
        />
        <button
          disabled={loading}
          className="btn btn-primary w-full text-white"
        >
          {loading ? "অপেক্ষা করুন..." : "Login"}
        </button>
        <p className="text-center text-sm">
          নতুন ব্যবহারকারী?{" "}
          <Link href="/register" className="link link-primary">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
