"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { Role, Status } from "@/types";

export type UserRow = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  status: Status;
};

type Loaded = {
  key: string;
  users: UserRow[];
  totalPages: number;
};

export function useUserList(page: number, status: string, limit = 10) {
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);

  const key = `${page}|${status}|${limit}|${refresh}`;

  useEffect(() => {
    let ignore = false;

    api
      .get("/api/users", {
        params: { page, limit, status: status || undefined },
      })
      .then((res) => {
        if (!ignore) {
          setData({
            key,
            users: Array.isArray(res.data?.users) ? res.data.users : [],
            totalPages: Math.max(1, Number(res.data?.totalPages) || 1),
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Failed to load users.");
          setData({ key, users: [], totalPages: 1 });
        }
      });

    return () => {
      ignore = true;
    };
  }, [key, page, status, limit]);

  const reload = useCallback(() => setRefresh((r) => r + 1), []);

  return {
    users: data?.users ?? [],
    totalPages: data?.totalPages ?? 1,
    loading: data?.key !== key,
    reload,
  };
}
