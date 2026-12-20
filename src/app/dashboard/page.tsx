"use client";
import { useSession, signOut } from "@/lib/auth-client";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function DashboardPage() {
  const { data: session, isPending } = useSession();

  const testApi = async () => {
    try {
      const res = await api.get("/api/users/me");
      toast.success(`Server বলছে: ${res.data.email}`);
    } catch {
      toast.error("API call ব্যর্থ");
    }
  };

  if (isPending) return <p className="p-10">Loading...</p>;
  if (!session) return <p className="p-10">Login করুন</p>;

  return (
    <div className="p-10 space-y-4">
      <h1 className="text-2xl font-bold">Welcome, {session.user.name}</h1>
      <div className="flex gap-3">
        <button onClick={testApi} className="btn btn-outline">Test JWT API</button>
        <button onClick={() => signOut()} className="btn btn-error text-white">Logout</button>
      </div>
    </div>
  );
}