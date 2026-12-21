import Link from "next/link";
import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import Logo from "./Logo";
import { Suspense } from "react";
import { CopyrightYear } from "./CopyrightYear";

const COLS = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/donation-requests", label: "Donation Requests" },
      { href: "/search", label: "Search Donors" },
      { href: "/funding", label: "Funding" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Login" },
      { href: "/register", label: "Register" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
];

const SOCIALS = [
  { href: "https://x.com", label: "X", Icon: FaXTwitter },
  { href: "https://facebook.com", label: "Facebook", Icon: FaFacebookF },
  { href: "https://linkedin.com", label: "LinkedIn", Icon: FaLinkedinIn },
  { href: "https://github.com", label: "GitHub", Icon: FaGithub },
];

export default function Footer() {
  return (
    <footer className="bg-neutral text-neutral-content">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-neutral-content/70">
            A community network that helps people in Bangladesh find blood
            donors and respond to donation requests quickly.
          </p>
          <div className="mt-5 flex gap-3">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:bg-primary hover:border-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {COLS.map((col) => (
          <div key={col.title}>
            <h3 className="font-display text-base font-semibold text-white">
              {col.title}
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-neutral-content/70 hover:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
  <p className="container-x py-5 text-center text-sm text-neutral-content/60">
    ©{" "}
    <Suspense fallback="2026">
      <CopyrightYear />
    </Suspense>{" "}
    DonorNest. All rights reserved.
  </p>
</div>
    </footer>
  );
}
