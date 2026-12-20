"use client";
import { useEffect, useState } from "react";
import axios from "axios";

export type District = { id: string; name: string; bn_name: string };
export type Upazila = { id: string; district_id: string; name: string; bn_name: string };

const API = process.env.NEXT_PUBLIC_API_URL;

export function useLocation(districtId: string) {
  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);

  useEffect(() => {
    axios.get(`${API}/api/location/districts`).then((r) => setDistricts(r.data));
  }, []);

  useEffect(() => {
    if (!districtId) return;
    axios
      .get(`${API}/api/location/upazilas`, { params: { districtId } })
      .then((r) => setUpazilas(r.data));
  }, [districtId]);

  return { districts, upazilas: districtId ? upazilas : [] };
}