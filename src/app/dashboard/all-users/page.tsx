"use client";

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  FiAlertTriangle,
  FiRefreshCw,
  FiRotateCcw,
  FiSearch,
  FiShield,
  FiX,
} from "react-icons/fi";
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

const STATUS_FILTERS: { value: "" | Status; label: string; dot: string }[] = [
  { value: "", label: "All users", dot: "bg-base-content/50" },
  { value: "active", label: "Active", dot: "bg-success" },
  { value: "blocked", label: "Blocked", dot: "bg-error" },
];

type ConfirmState =
  | {
      kind: "status";
      user: UserRow;
      nextStatus: Status;
      title: string;
      description: string;
      confirmLabel: string;
    }
  | {
      kind: "role";
      user: UserRow;
      nextRole: Role;
      title: string;
      description: string;
      confirmLabel: string;
    };

function Content() {
  const { user: me } = useCurrentUser();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<"" | Status>("");
  const [search, setSearch] = useState("");
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmState | null>(
    null,
  );
  const [submitting, setSubmitting] = useState(false);

  const { users, totalPages, loading, reload } = useUserList(page, status);

  useEffect(() => {
    if (!pendingConfirm || submitting) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPendingConfirm(null);
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [pendingConfirm, submitting]);

  const patchUser = async (url: string, body: object, success: string) => {
    setSubmitting(true);
    try {
      await api.patch(url, body);
      toast.success(success);
      setPendingConfirm(null);
      reload();
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;
      toast.error(message ?? "Action failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const changeStatus = (u: UserRow, next: Status) => {
    if (next === "blocked") {
      setPendingConfirm({
        kind: "status",
        user: u,
        nextStatus: next,
        title: `Block ${u.name}?`,
        description: `${u.email} will no longer be able to create donation requests while blocked.`,
        confirmLabel: "Yes, block",
      });
      return;
    }
    void patchUser(
      `/api/users/${u._id}/status`,
      { status: next },
      `User ${next}`,
    );
  };

  const changeRole = (u: UserRow, next: Role) => {
    if (next === "admin") {
      setPendingConfirm({
        kind: "role",
        user: u,
        nextRole: next,
        title: `Make ${u.name} an admin?`,
        description: `${u.email} will gain full administrative access to users and donation requests.`,
        confirmLabel: "Yes, make admin",
      });
      return;
    }
    void patchUser(
      `/api/users/${u._id}/role`,
      { role: next },
      `Role changed to ${next}`,
    );
  };

  const executeConfirm = async () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === "status") {
      await patchUser(
        `/api/users/${pendingConfirm.user._id}/status`,
        { status: pendingConfirm.nextStatus },
        `User ${pendingConfirm.nextStatus}`,
      );
    } else {
      await patchUser(
        `/api/users/${pendingConfirm.user._id}/role`,
        { role: pendingConfirm.nextRole },
        `Role changed to ${pendingConfirm.nextRole}`,
      );
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.role, u.status].join(" ").toLowerCase().includes(q),
    );
  }, [users, search]);

  const hasActiveFilters = Boolean(status || search.trim());

  const handleReset = () => {
    setStatus("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header + Search & Status Tabs */}
      <section className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
        <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Access Control
              </span>
              <h1 className="section-title mt-3">All users</h1>
              <p className="mt-1.5 text-sm text-base-content/65">
                Manage account statuses, promote volunteers, or assign admin
                permissions.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2.5 rounded-2xl border border-base-300/70 bg-base-200/50 px-4 py-2 text-xs">
                <span className="text-base-content/60">Visible</span>
                <span className="font-display text-sm font-bold text-base-content">
                  {filteredUsers.length}
                  {search.trim() ? ` / ${users.length}` : ""}
                </span>
              </div>

              <button
                type="button"
                onClick={reload}
                disabled={loading}
                className="btn btn-outline btn-sm h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap"
                aria-label="Refresh users"
              >
                <FiRefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Search + Reset */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative block flex-1">
              <FiSearch className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-base-content/45" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, role, or status..."
                className="input input-bordered h-11 w-full rounded-2xl border-base-300/90 bg-base-200/35 pr-10 pl-11 text-sm transition-colors focus:border-primary focus:bg-base-100 focus:outline-none"
                aria-label="Search users"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-base-content/50 hover:bg-base-200 hover:text-base-content"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="btn btn-ghost btn-sm h-11 gap-1.5 rounded-2xl px-4 text-base-content/75 hover:bg-base-200 hover:text-base-content whitespace-nowrap"
              >
                <FiRotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Spacious Status Tabs */}
          <div className="mt-5 border-t border-base-300/60 pt-5">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {STATUS_FILTERS.map((f) => {
                const active = status === f.value;
                return (
                  <button
                    key={f.value || "all"}
                    type="button"
                    onClick={() => {
                      setStatus(f.value);
                      setPage(1);
                    }}
                    aria-pressed={active}
                    className={`relative flex items-center gap-3 overflow-hidden rounded-2xl border px-4 py-3 text-left transition-all ${
                      active
                        ? "border-primary/40 bg-primary/6 text-base-content shadow-2xs"
                        : "border-base-300/75 bg-base-100 text-base-content/70 hover:border-base-300 hover:bg-base-200/45 hover:text-base-content"
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${f.dot}`} />
                    <span className="text-sm font-semibold">{f.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-primary"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Table / States */}
      <section aria-busy={loading}>
        {loading && users.length === 0 ? (
          <div className="space-y-3 rounded-3xl border border-base-300/80 bg-base-100 p-6">
            <div className="skeleton h-11 w-full rounded-2xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
            <div className="skeleton h-14 w-full rounded-2xl" />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-base-300 bg-base-100 p-12 text-center text-base-content/60">
            No users found.
          </div>
        ) : (
          <div
            className={`overflow-x-auto rounded-3xl border border-base-300/90 bg-base-100 shadow-xs ${
              loading ? "opacity-60 transition-opacity" : ""
            }`}
          >
            <table className="table table-zebra">
              <thead>
                <tr className="border-b border-base-300/80 bg-base-200/60 text-xs uppercase tracking-wider text-base-content/65">
                  <th>Avatar</th>
                  <th>Email</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-base-300/50 text-sm">
                {filteredUsers.map((u) => {
                  const isMe = u.email === me?.email;
                  return (
                    <tr
                      key={u._id}
                      className="transition-colors hover:bg-base-200/40"
                    >
                      <td>
                        <div className="avatar">
                          <div className="h-10 w-10 rounded-full ring-1 ring-base-300">
                            {u.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={u.image}
                                alt={u.name}
                                className="object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center bg-primary font-bold text-white">
                                {u.name?.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap text-base-content/80">
                        {u.email}
                      </td>
                      <td className="whitespace-nowrap font-semibold text-base-content">
                        {u.name}
                        {isMe && (
                          <span className="badge badge-sm badge-outline ml-2">
                            You
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={`badge badge-soft capitalize ${ROLE_STYLE[u.role]}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="whitespace-nowrap">
                        <span
                          className={`badge badge-soft capitalize ${
                            u.status === "active"
                              ? "badge-success"
                              : "badge-error"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right">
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
      </section>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center pt-1">
          <Pagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {pendingConfirm && (
        <div
          className="modal modal-open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-confirm-title"
        >
          <div className="modal-box max-w-md rounded-2xl border border-base-300 bg-base-100 p-6 shadow-xl">
            <div className="flex items-start gap-3.5">
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  pendingConfirm.kind === "status"
                    ? "bg-error/12 text-error"
                    : "bg-primary/12 text-primary"
                }`}
              >
                {pendingConfirm.kind === "status" ? (
                  <FiAlertTriangle className="h-5 w-5" />
                ) : (
                  <FiShield className="h-5 w-5" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <h3
                  id="user-confirm-title"
                  className="font-display text-lg font-bold text-base-content"
                >
                  {pendingConfirm.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-base-content/70">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>

            <div className="modal-action mt-6 gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setPendingConfirm(null)}
                className="btn btn-ghost btn-sm rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={executeConfirm}
                className={`btn btn-sm rounded-xl px-4 ${
                  pendingConfirm.kind === "status"
                    ? "btn-error text-white"
                    : "btn-primary"
                }`}
              >
                {submitting ? "Please wait..." : pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close confirmation dialog"
            disabled={submitting}
            onClick={() => setPendingConfirm(null)}
            className="modal-backdrop bg-black/40 backdrop-blur-[1px]"
          />
        </div>
      )}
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