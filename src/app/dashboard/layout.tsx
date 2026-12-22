"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiHome, FiLogOut, FiMenu } from "react-icons/fi";
import RoleGuard from "@/components/RoleGuard";
import Logo from "@/components/layout/Logo";
import { MENU } from "@/components/dashboard/menu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { signOut } from "@/lib/auth-client";
import { Suspense } from "react";

const closeDrawer = () => {
  const el = document.getElementById("dash-drawer") as HTMLInputElement | null;
  if (el) el.checked = false;
};

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role } = useCurrentUser();

  const items = MENU[role ?? "donor"];

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  const handleLogout = async () => {
    await signOut({ fetchOptions: { onSuccess: () => router.push("/") } });
  };

  return (
    <div className="drawer lg:drawer-open">
      <input id="dash-drawer" type="checkbox" className="drawer-toggle" />

      {/* মূল কনটেন্ট (full-width) */}
      <div className="drawer-content flex min-h-screen flex-col bg-base-200">
        {/* শুধু মোবাইলে sidebar খোলার বাটন */}
        <div className="flex items-center gap-3 border-b border-base-300 bg-base-100 px-4 py-3 lg:hidden">
          <label
            htmlFor="dash-drawer"
            className="btn btn-ghost btn-square btn-sm"
            aria-label="Open sidebar"
          >
            <FiMenu className="h-5 w-5" />
          </label>
          <Logo />
        </div>

        <div className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>

      {/* Sidebar */}
      <div className="drawer-side z-40">
        <label
          htmlFor="dash-drawer"
          aria-label="Close sidebar"
          className="drawer-overlay"
        />
        <aside className="flex min-h-full w-72 flex-col border-r border-base-300 bg-base-100">
          <div className="border-b border-base-300 p-5">
            <Logo />
            <span className="badge badge-primary badge-outline mt-3 capitalize">
              {role}
            </span>
          </div>

          <ul className="menu w-full flex-1 gap-1 p-3">
            {items.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={closeDrawer}
                  className={isActive(href) ? "menu-active" : ""}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="border-t border-base-300 p-3">
            <ul className="menu w-full gap-1 p-0">
              <li>
                <Link href="/" onClick={closeDrawer}>
                  <FiHome className="h-4 w-4" />
                  Back to website
                </Link>
              </li>
              <li>
                <button onClick={handleLogout}>
                  <FiLogOut className="h-4 w-4" />
                  Logout
                </button>
              </li>
            </ul>

            <div className="mt-3 flex items-center gap-3 rounded-box bg-base-200 p-3">
              <div className="avatar">
                <div className="h-10 w-10 rounded-full">
                  {user?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt={user.name} />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-primary text-white">
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user?.name}</p>
                <p className="truncate text-xs text-base-content/60">
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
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
