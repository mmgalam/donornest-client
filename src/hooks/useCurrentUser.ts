"use client";
import { useSession } from "@/lib/auth-client";
import type { Role, Status } from "@/types";

export function useCurrentUser() {
  const { data, isPending } = useSession();
  const user = data?.user;

  return {
    user,
    role: (user?.role as Role | undefined) ?? undefined,
    status: (user?.status as Status | undefined) ?? undefined,
    isPending,
    isLoggedIn: !!user,
  };
}
