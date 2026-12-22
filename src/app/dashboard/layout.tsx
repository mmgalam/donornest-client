"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiHome, FiLogOut, FiMenu } from "react-icons/fi";
import RoleGuard from "@/components/RoleGuard";
import Logo from "@/components/layout/Logo";
import { MENU } from "@/components/dashboard/menu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { signOut } from "@/lib/auth-client";

const closeDrawer = () => {
  const el = document.getElementById("dash-drawer") as HTMLInputElement | null;
  if (el) el.checked = false;
};

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role } = useCurrentUser();

  const activeRole = role ?? "donor";
  const items = MENU[activeRole];

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const handleLogout = async () => {
    closeDrawer();
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="dash-drawer" type="checkbox" className="drawer-toggle" />

      {/* মূল কনটেন্ট (full-width) */}
      <div className="drawer-content flex min-h-screen flex-col bg-base-200/70">
        {/* শুধু মোবাইলে sidebar খোলার বাটন */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-base-300/80 bg-base-100/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <label
              htmlFor="dash-drawer"
              className="btn btn-ghost btn-square btn-sm rounded-xl border border-base-300/70"
              aria-label="Open sidebar"
            >
              <FiMenu className="h-5 w-5" />
            </label>
            <Link href="/dashboard">
              <Logo />
            </Link>
          </div>
          <span className="badge badge-primary badge-outline badge-sm font-semibold capitalize">
            {activeRole}
          </span>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Sidebar */}
      <div className="drawer-side z-40">
        <label
          htmlFor="dash-drawer"
          aria-label="Close sidebar"
          className="drawer-overlay"
        />
        <aside className="flex min-h-full w-72 flex-col border-r border-base-300/80 bg-base-100">
          <div className="flex items-center justify-between border-b border-base-300/70 px-5 py-4">
            <Link href="/dashboard" onClick={closeDrawer}>
              <Logo />
            </Link>
            <span className="badge badge-primary badge-outline badge-sm font-semibold capitalize">
              {activeRole}
            </span>
          </div>

          <nav
            className="flex-1 space-y-1 px-3 py-4"
            aria-label="Dashboard navigation"
          >
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-base-content/50">
              Navigation
            </p>

            <ul className="menu w-full gap-1 p-0">
              {items.map(({ href, label, Icon, badge }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={closeDrawer}
                      className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-primary/12 text-primary ring-1 ring-primary/20"
                          : "text-base-content/75 hover:bg-base-200/80 hover:text-base-content"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{label}</span>
                      </span>
                      {badge && (
                        <span className="badge badge-ghost badge-xs shrink-0 text-[10px] font-semibold uppercase">
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-base-300/70 p-3">
            <ul className="menu w-full gap-1 p-0">
              <li>
                <Link
                  href="/"
                  onClick={closeDrawer}
                  className="rounded-xl text-base-content/75 hover:bg-base-200/80 hover:text-base-content"
                >
                  <FiHome className="h-4 w-4" />
                  <span>Back to website</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl text-error hover:bg-error/10"
                >
                  <FiLogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </li>
            </ul>

            <Link
              href="/dashboard/profile"
              onClick={closeDrawer}
              className="mt-3 flex items-center gap-3 rounded-2xl border border-base-300/70 bg-base-200/60 p-3 transition-colors hover:border-primary/35 hover:bg-base-200"
            >
              <div className="avatar">
                <div className="h-10 w-10 rounded-full ring-2 ring-primary/50 ring-offset-1 ring-offset-base-100">
                  {user?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "User avatar"}
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-primary text-sm font-bold text-white">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-base-content">
                  {user?.name || "DonorNest User"}
                </p>
                <p className="truncate text-xs text-base-content/60">
                  {user?.email}
                </p>
              </div>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        }
      >
        <Shell>{children}</Shell>
      </Suspense>
    </RoleGuard>
  );
}