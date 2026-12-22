"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { DonationRequest } from "@/types";

type Loaded = {
  key: string;
  requests: DonationRequest[];
  totalPages: number;
};

export function useDonationList(
  endpoint: string,
  page: number,
  status: string,
  limit = 10,
) {
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);

  const key = `${endpoint}|${page}|${status}|${limit}|${refresh}`;

  useEffect(() => {
    let ignore = false;

    api
      .get(endpoint, { params: { page, limit, status: status || undefined } })
      .then((res) => {
        if (!ignore) {
          setData({
            key,
            requests: Array.isArray(res.data?.requests)
              ? res.data.requests
              : [],
            totalPages: Math.max(1, Number(res.data?.totalPages) || 1),
          });
        }
      })
      .catch(() => {
        if (!ignore) {
          toast.error("Failed to load donation requests.");
          setData({ key, requests: [], totalPages: 1 });
        }
      });

    return () => {
      ignore = true;
    };
  }, [key, endpoint, page, status, limit]);

  const reload = useCallback(() => setRefresh((r) => r + 1), []);

  return {
    requests: data?.requests ?? [],
    totalPages: data?.totalPages ?? 1,
    loading: data?.key !== key,
    reload,
  };
}
