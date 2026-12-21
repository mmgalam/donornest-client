"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FiMenu } from "react-icons/fi";
import { useSession, signOut } from "@/lib/auth-client";
import Logo from "./Logo";

const closeDropdown = () =>
  (document.activeElement as HTMLElement | null)?.blur();

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  const links = [
    { href: "/donation-requests", label: "Donation Requests" },
    ...(user ? [{ href: "/funding", label: "Funding" }] : []),
  ];

  const linkClass = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${
      pathname === href
        ? "bg-primary/10 text-primary"
        : "text-base-content/80 hover:bg-base-200"
    }`;

  const handleLogout = async () => {
    closeDropdown();
    await signOut({ fetchOptions: { onSuccess: () => router.push("/") } });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          {/* মোবাইল মেনু */}
          <div className="dropdown lg:hidden">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-square btn-sm"
              aria-label="Open menu"
            >
              <FiMenu className="h-5 w-5" />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-3 w-56 rounded-box border border-base-300 bg-base-100 p-2 shadow"
            >
              <li>
                <Link href="/" onClick={closeDropdown}>
                  Home
                </Link>
              </li>
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={closeDropdown}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Logo />
        </div>

        {/* ডেস্কটপ মেনু */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {isPending ? (
            <div className="skeleton h-9 w-20" />
          ) : user ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="avatar cursor-pointer"
                aria-label="Open user menu"
              >
                <div className="h-10 w-10 rounded-full ring-2 ring-primary ring-offset-2 ring-offset-base-100">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt={user.name} />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-primary text-white">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <ul
                tabIndex={0}
                className="menu dropdown-content z-50 mt-3 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow"
              >
                <li className="pointer-events-none px-3 py-2">
                  <span className="block font-semibold">{user.name}</span>
                  <span className="block truncate text-xs text-base-content/60">
                    {user.email}
                  </span>
                </li>
                <li>
                  <Link href="/dashboard" onClick={closeDropdown}>
                    Dashboard
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout}>Logout</button>
                </li>
              </ul>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm px-5">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/90 backdrop-blur">
          <div className="container-x flex h-16 items-center justify-between">
            <Logo />
            <div className="skeleton h-9 w-20" />
          </div>
        </header>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
