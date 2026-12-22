import Link from "next/link";
import { Suspense } from "react";
import {
  FaFacebookF,
  FaGithub,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import Logo from "./Logo";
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
    <footer className="border-t border-white/10 bg-neutral text-neutral-content">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
        {/* Brand Column */}
        <div className="lg:col-span-5">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Logo light />
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-content/75">
            A community network that helps people in Bangladesh find blood
            donors and respond to donation requests quickly.
          </p>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-content focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Navigation Columns */}
        <div className="grid grid-cols-2 gap-8 sm:col-span-1 lg:col-span-7 lg:grid-cols-2 lg:justify-items-end">
          {COLS.map((col) => (
            <div key={col.title} className="w-full max-w-48">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex items-center text-neutral-content/75 transition-colors duration-200 hover:translate-x-0.5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 bg-black/15">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-center text-sm text-neutral-content/65 sm:flex-row sm:text-left">
          <p>
            ©{" "}
            <Suspense fallback="2026">
              <CopyrightYear />
            </Suspense>{" "}
            DonorNest. All rights reserved.
          </p>
          <p className="text-xs text-neutral-content/55">
            Built for community blood donation in Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}