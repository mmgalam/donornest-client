"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FiChevronDown,
  FiDroplet,
  FiHeart,
  FiLayout,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiUser,
  FiUserPlus,
} from "react-icons/fi";
import { useSession, signOut } from "@/lib/auth-client";
import Logo from "./Logo";

const closeDropdown = () =>
  (document.activeElement as HTMLElement | null)?.blur();

type SessionUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
};

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as SessionUser | undefined;

  const navLinks = [
    { href: "/", label: "Home", icon: null },
    { href: "/donation-requests", label: "Donation Requests", icon: FiDroplet },
    { href: "/search", label: "Find Donors", icon: FiSearch },
    ...(user ? [{ href: "/funding", label: "Funding", icon: FiHeart }] : []),
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname?.startsWith(href);

  const linkClass = (href: string) =>
    `group relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
      isActive(href)
        ? "bg-primary/12 text-primary shadow-xs ring-1 ring-primary/20"
        : "text-base-content/75 hover:bg-base-200/80 hover:text-base-content"
    }`;

  const handleLogout = async () => {
    closeDropdown();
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
    <header className="sticky top-0 z-40 border-b border-base-300/80 bg-base-100/85 backdrop-blur-md supports-backdrop-filter:bg-base-100/75">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        {/* Left: Mobile Trigger + Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="dropdown lg:hidden">
            <button
              type="button"
              tabIndex={0}
              className="btn btn-ghost btn-square btn-sm rounded-xl border border-base-300/70"
              aria-label="Open navigation menu"
            >
              <FiMenu className="h-5 w-5" />
            </button>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-64 gap-1 rounded-2xl border border-base-300 bg-base-100 p-2.5 shadow-xl"
            >
              <li className="menu-title px-3 py-1 text-[11px] uppercase tracking-wider text-base-content/50">
                Navigation
              </li>
              {navLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={closeDropdown}
                      className={`rounded-xl py-2.5 font-medium ${
                        isActive(item.href)
                          ? "bg-primary/12 text-primary"
                          : "text-base-content/80"
                      }`}
                    >
                      {Icon && <Icon className="h-4 w-4" />}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}

              <div className="divider my-1" />

              {user ? (
                <li>
                  <Link
                    href="/dashboard"
                    onClick={closeDropdown}
                    className="rounded-xl py-2.5 font-medium"
                  >
                    <FiLayout className="h-4 w-4 text-primary" />
                    <span>Dashboard</span>
                  </Link>
                </li>
              ) : (
                <li>
                  <Link
                    href="/register"
                    onClick={closeDropdown}
                    className="rounded-xl py-2.5 font-medium text-primary"
                  >
                    <FiUserPlus className="h-4 w-4" />
                    <span>Join as a donor</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <Link
            href="/"
            aria-label="DonorNest home"
            className="flex items-center rounded-xl py-1 transition-opacity hover:opacity-90"
          >
            <Logo />
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav
          className="hidden items-center gap-1 rounded-2xl border border-base-300/60 bg-base-200/40 p-1 lg:flex"
          aria-label="Main navigation"
        >
          {navLinks.slice(1).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={linkClass(item.href)}
              >
                {Icon && <Icon className="h-3.5 w-3.5 opacity-80" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth / Profile Actions */}
        <div className="flex items-center gap-2.5">
          {isPending ? (
            <div className="flex items-center gap-2">
              <div className="skeleton h-9 w-24 rounded-xl" />
              <div className="skeleton h-10 w-10 rounded-full" />
            </div>
          ) : user ? (
            <div className="dropdown dropdown-end">
              <button
                type="button"
                tabIndex={0}
                className="group flex items-center gap-2.5 rounded-full border border-base-300/80 bg-base-100 py-1 pr-3 pl-1.5 transition-all hover:border-primary/40 hover:shadow-sm"
                aria-label="Open user menu"
              >
                <div className="avatar">
                  <div className="h-8 w-8 rounded-full ring-2 ring-primary/70 ring-offset-1 ring-offset-base-100">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt={user.name || "User avatar"}
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center bg-primary text-xs font-semibold text-primary-content">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </span>
                    )}
                  </div>
                </div>
                <span className="hidden max-w-28 truncate text-sm font-medium text-base-content sm:inline">
                  {user.name?.split(" ")[0] || "Account"}
                </span>
                <FiChevronDown className="h-4 w-4 text-base-content/60 transition-transform duration-200 group-focus:rotate-180" />
              </button>

              <ul
                tabIndex={0}
                className="menu dropdown-content z-50 mt-3 w-64 gap-1 rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl"
              >
                <li className="pointer-events-none">
                  <div className="block rounded-xl bg-base-200/60 px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold text-base-content">
                        {user.name || "DonorNest User"}
                      </span>
                      {user.role && (
                        <span className="badge badge-primary badge-outline badge-xs uppercase">
                          {user.role}
                        </span>
                      )}
                    </div>
                    <span className="mt-0.5 block truncate text-xs text-base-content/60">
                      {user.email}
                    </span>
                  </div>
                </li>

                <li className="mt-1">
                  <Link
                    href="/dashboard"
                    onClick={closeDropdown}
                    className="rounded-xl py-2.5 font-medium"
                  >
                    <FiLayout className="h-4 w-4 text-primary" />
                    <span>Dashboard</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/profile"
                    onClick={closeDropdown}
                    className="rounded-xl py-2.5 font-medium"
                  >
                    <FiUser className="h-4 w-4 text-base-content/70" />
                    <span>Profile</span>
                  </Link>
                </li>

                <div className="divider my-1" />

                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl py-2.5 font-medium text-error hover:bg-error/10"
                  >
                    <FiLogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/register"
                className="btn btn-ghost btn-sm hidden rounded-xl px-3.5 sm:inline-flex"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="btn btn-primary btn-sm rounded-xl px-5 shadow-xs"
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function NavbarFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-base-300/80 bg-base-100/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="skeleton h-8 w-8 rounded-xl lg:hidden" />
          <Link href="/" aria-label="DonorNest home">
            <Logo />
          </Link>
        </div>
        <div className="skeleton hidden h-9 w-72 rounded-2xl lg:block" />
        <div className="flex items-center gap-2">
          <div className="skeleton h-8 w-20 rounded-xl" />
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarContent />
    </Suspense>
  );
}