"use client";
import axios from "axios";
import toast from "react-hot-toast";
import { signOut } from "@/lib/auth-client";
import { api } from "@/lib/api";
import RoleGuard from "@/components/RoleGuard";
import { useCurrentUser } from "@/hooks/useCurrentUser";

function Content() {
  const { user, role, status } = useCurrentUser();

  const call = async (url: string, label: string) => {
    try {
      const res = await api.get(url);
      toast.success(`${label}: সফল`);
      console.log(label, res.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(`${label}: ${err.response?.status} ${err.response?.data?.message ?? ""}`);
      }
    }
  };

  return (
    <div className="p-10 space-y-4">
      <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
      <p>
        Role: <b className="text-error">{role}</b> | Status: <b>{status}</b>
      </p>

      <div className="flex flex-wrap gap-3">
        <button onClick={() => call("/api/users/me", "Me")} className="btn btn-outline">
          Test /me (সবাই)
        </button>
        <button onClick={() => call("/api/users", "All users")} className="btn btn-outline">
          Test /users (শুধু admin)
        </button>
        <button onClick={() => signOut()} className="btn btn-error text-white">
          Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RoleGuard>
      <Content />
    </RoleGuard>
  );
}