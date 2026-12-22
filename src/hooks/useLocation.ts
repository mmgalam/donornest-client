"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export type District = { id: string; name: string; bn_name: string };
export type Upazila = {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
};

// সেশন চলাকালীন একই লিস্ট বারবার ফেচ এড়াতে হালকা ইন-মেমরি ক্যাশ
let districtsCache: District[] | null = null;
const upazilasCache = new Map<string, Upazila[]>();

function useDistricts() {
  const [districts, setDistricts] = useState<District[]>(
    () => districtsCache ?? [],
  );

  useEffect(() => {
    if (districtsCache) return;
    let ignore = false;

    api
      .get("/api/location/districts")
      .then((res) => {
        const list = Array.isArray(res.data) ? (res.data as District[]) : [];
        districtsCache = list;
        if (!ignore) setDistricts(list);
      })
      .catch(() => {
        if (!ignore) setDistricts([]);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return districts;
}

function useUpazilas(districtId: string) {
  const [loaded, setLoaded] = useState<{
    districtId: string;
    list: Upazila[];
  } | null>(null);

  useEffect(() => {
    if (!districtId || upazilasCache.has(districtId)) return;
    let ignore = false;

    api
      .get("/api/location/upazilas", { params: { districtId } })
      .then((res) => {
        const list = Array.isArray(res.data) ? (res.data as Upazila[]) : [];
        upazilasCache.set(districtId, list);
        if (!ignore) setLoaded({ districtId, list });
      })
      .catch(() => {
        if (!ignore) setLoaded({ districtId, list: [] });
      });

    return () => {
      ignore = true;
    };
  }, [districtId]);

  if (!districtId) return [];
  const cached = upazilasCache.get(districtId);
  if (cached) return cached;
  return loaded?.districtId === districtId ? loaded.list : [];
}

export function useLocation(districtId: string) {
  const districts = useDistricts();
  const upazilas = useUpazilas(districtId);
  return { districts, upazilas };
}

// district-এর নাম দিয়ে কাজ করে (edit ও donation ফর্মের জন্য)
export function useLocationByName(districtName: string) {
  const districts = useDistricts();
  const districtId = districts.find((d) => d.name === districtName)?.id ?? "";
  const upazilas = useUpazilas(districtId);
  return { districts, upazilas };
}
