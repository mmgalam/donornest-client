"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiArrowLeft, FiShieldOff } from "react-icons/fi";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { Role } from "@/types";

type Props = {
  allowed?: Role[]; // ফাঁকা থাকলে যেকোনো লগইন করা user ঢুকতে পারবে
  children: React.ReactNode;
};

export default function RoleGuard({ allowed, children }: Props) {
  const router = useRouter();
  const { role, isPending, isLoggedIn } = useCurrentUser();

  useEffect(() => {
    if (!isPending && !isLoggedIn) {
      router.replace("/login");
    }
  }, [isPending, isLoggedIn, router]);

  if (isPending || !isLoggedIn) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <span
          className="loading loading-spinner loading-lg text-primary"
          aria-label="Checking permissions"
        />
      </div>
    );
  }

  if (allowed && allowed.length > 0 && (!role || !allowed.includes(role))) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-base-300/80 bg-base-100 p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-error/10 text-error">
            <FiShieldOff className="h-6 w-6" />
          </div>
          <p className="mt-4 font-display text-4xl font-bold text-primary">
            403
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-base-content">
            Access denied
          </h2>
          <p className="mt-2 text-sm text-base-content/65">
            You don&apos;t have permission to view this page.
          </p>
          <Link
            href="/dashboard"
            className="btn btn-primary btn-sm mt-6 h-10 gap-2 rounded-2xl px-5 shadow-xs"
          >
            <FiArrowLeft className="h-4 w-4" />
            <span>Back to dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
