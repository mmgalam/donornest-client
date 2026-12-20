"use client";
import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import RoleGuard from "@/components/RoleGuard";
import ActionMenu from "@/components/dashboard/ActionMenu";
import Pagination from "@/components/dashboard/Pagination";
import { api } from "@/lib/api";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useUserList, type UserRow } from "@/hooks/useUserList";
import type { Role, Status } from "@/types";

const ROLE_STYLE: Record<Role, string> = {
  admin: "badge-primary",
  volunteer: "badge-info",
  donor: "badge-ghost",
};

const confirm = async (title: string, confirmText: string) => {
  const result = await Swal.fire({
    title,
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#b3122f",
    confirmButtonText: confirmText,
  });
  return result.isConfirmed;
};

function Content() {
  const { user: me } = useCurrentUser();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const { users, totalPages, loading, reload } = useUserList(page, status);

  const request = async (url: string, body: object, success: string) => {
    try {
      await api.patch(url, body);
      toast.success(success);
      reload();
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;
      toast.error(message ?? "কাজটি ব্যর্থ হয়েছে");
    }
  };

  const changeStatus = async (u: UserRow, next: Status) => {
    if (
      next === "blocked" &&
      !(await confirm(`Block ${u.name}?`, "Yes, block"))
    )
      return;
    request(`/api/users/${u._id}/status`, { status: next }, `User ${next}`);
  };

  const changeRole = async (u: UserRow, next: Role) => {
    if (
      next === "admin" &&
      !(await confirm(`Make ${u.name} an admin?`, "Yes, make admin"))
    )
      return;
    request(
      `/api/users/${u._id}/role`,
      { role: next },
      `Role changed to ${next}`,
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="section-title">All users</h1>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="select select-bordered select-sm"
          aria-label="Filter by status"
        >
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {loading ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-box border border-dashed border-base-300 bg-base-100 p-10 text-center text-base-content/60">
          No users found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
          <table className="table">
            <thead>
              <tr>
                <th>Avatar</th>
                <th>Email</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isMe = u.email === me?.email;
                return (
                  <tr key={u._id}>
                    <td>
                      <div className="avatar">
                        <div className="h-10 w-10 rounded-full">
                          {u.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={u.image} alt={u.name} />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center bg-primary text-white">
                              {u.name?.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td className="font-medium">
                      {u.name}
                      {isMe && (
                        <span className="badge badge-sm badge-outline ml-2">
                          You
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge badge-soft capitalize ${ROLE_STYLE[u.role]}`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge badge-soft capitalize ${u.status === "active" ? "badge-success" : "badge-error"}`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="text-right">
                      {!isMe && (
                        <ActionMenu
                          actions={[
                            {
                              label: "Block user",
                              danger: true,
                              hidden: u.status !== "active",
                              onClick: () => changeStatus(u, "blocked"),
                            },
                            {
                              label: "Unblock user",
                              hidden: u.status !== "blocked",
                              onClick: () => changeStatus(u, "active"),
                            },
                            {
                              label: "Make volunteer",
                              hidden: u.role !== "donor",
                              onClick: () => changeRole(u, "volunteer"),
                            },
                            {
                              label: "Make admin",
                              hidden: u.role === "admin",
                              onClick: () => changeRole(u, "admin"),
                            },
                          ]}
                        />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex justify-center">
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>
    </div>
  );
}

export default function AllUsersPage() {
  return (
    <RoleGuard allowed={["admin"]}>
      <Content />
    </RoleGuard>
  );
}
