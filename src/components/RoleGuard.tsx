"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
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
      <div className="min-h-[50vh] flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (allowed && allowed.length > 0 && (!role || !allowed.includes(role))) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-2">
        <h2 className="text-3xl font-bold text-primary">403</h2>
        <p>এই পেজ দেখার অনুমতি আপনার নেই</p>
      </div>
    );
  }

  return <>{children}</>;
}
