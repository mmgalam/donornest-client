"use client";

import { useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiDroplet, FiSearch } from "react-icons/fi";
import Reveal from "@/components/motion/Reveal";

const GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
type Group = (typeof GROUPS)[number];

// কোন গ্রুপ কাকে রক্ত দিতে পারে
const CAN_GIVE: Record<Group, Group[]> = {
  "A+": ["A+", "AB+"],
  "A-": ["A+", "A-", "AB+", "AB-"],
  "B+": ["B+", "AB+"],
  "B-": ["B+", "B-", "AB+", "AB-"],
  "AB+": ["AB+"],
  "AB-": ["AB+", "AB-"],
  "O+": ["O+", "A+", "B+", "AB+"],
  "O-": [...GROUPS],
};

// কোন গ্রুপ কার কাছ থেকে নিতে পারে (উপরের তালিকা উল্টে বানানো)
const CAN_RECEIVE = Object.fromEntries(
  GROUPS.map((g) => [g, GROUPS.filter((d) => CAN_GIVE[d].includes(g))]),
) as Record<Group, Group[]>;

function Chips({ list, tone }: { list: Group[]; tone: "give" | "receive" }) {
  const style =
    tone === "give"
      ? "border-primary/25 bg-primary/10 text-primary"
      : "border-base-300 bg-base-200/70 text-base-content";

  return (
    <ul className="flex flex-wrap gap-2">
      {list.map((g) => (
        <li
          key={g}
          className={`rounded-xl border px-3 py-1 font-display text-sm font-bold transition-transform duration-150 hover:-translate-y-0.5 ${style}`}
        >
          {g}
        </li>
      ))}
    </ul>
  );
}

export default function Hero() {
  const [selected, setSelected] = useState<Group>("O+");

  const note =
    selected === "O-"
      ? "Universal red-cell donor"
      : selected === "AB+"
        ? "Universal red-cell recipient"
        : null;

  return (
    <section className="relative overflow-hidden border-b border-base-300/70 bg-base-100">
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-primary/6 blur-3xl"
      />

      <div className="container-x relative grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-12 lg:py-24">
        {/* বাঁ দিক: heading ও বাটন */}
        <Reveal className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
            <FiDroplet className="h-3.5 w-3.5" />
            <span>Community Blood Network · Bangladesh</span>
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight text-base-content sm:text-5xl lg:text-6xl">
            Blood, when it is needed,{" "}
            <span className="text-primary">from people nearby.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-base-content/70 sm:text-lg">
            DonorNest connects donors across Bangladesh&apos;s districts and
            upazilas with patients who need blood. Register once and respond to
            requests in your area.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="btn btn-primary btn-lg gap-2 whitespace-nowrap rounded-2xl px-6 shadow-xs"
            >
              <span>Join as a donor</span>
              <FiArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/search"
              className="btn btn-outline btn-lg gap-2 whitespace-nowrap rounded-2xl border-base-300 px-6 hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            >
              <FiSearch className="h-4 w-4" />
              <span>Search Donors</span>
            </Link>
          </div>
        </Reveal>

        {/* ডান দিক: Blood group compatibility টুল */}
        <Reveal
          delay={0.12}
          className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-lg shadow-base-300/30 lg:col-span-5"
        >
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <div className="p-5 sm:p-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-base-content">
                  Who can give to whom?
                </h2>
                <p className="mt-1 text-sm text-base-content/65">
                  Pick a blood group to see its matches.
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary font-display text-sm font-bold text-primary-content shadow-xs">
                {selected}
              </span>
            </div>

            <div
              className="mt-5 grid grid-cols-4 gap-2"
              role="group"
              aria-label="Blood group"
            >
              {GROUPS.map((g) => {
                const active = selected === g;
                return (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(g)}
                    className={`rounded-2xl border py-3 font-display text-base font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-lg ${
                      active
                        ? "border-primary bg-primary text-primary-content shadow-xs"
                        : "border-base-300 bg-base-100 text-base-content hover:-translate-y-0.5 hover:border-primary/45 hover:bg-base-200/50"
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>

            {note && (
              <p className="mt-4 rounded-2xl border border-primary/20 bg-primary/8 px-3.5 py-2 text-xs font-semibold text-primary">
                {note}
              </p>
            )}

            <div
              className="mt-5 space-y-5 border-t border-base-300/70 pt-5"
              aria-live="polite"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-base-content">
                    {selected} can give to
                  </span>
                  <span className="text-xs text-base-content/55">
                    {CAN_GIVE[selected].length}{" "}
                    {CAN_GIVE[selected].length === 1 ? "group" : "groups"}
                  </span>
                </div>
                <Chips list={CAN_GIVE[selected]} tone="give" />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-base-content">
                    {selected} can receive from
                  </span>
                  <span className="text-xs text-base-content/55">
                    {CAN_RECEIVE[selected].length}{" "}
                    {CAN_RECEIVE[selected].length === 1 ? "group" : "groups"}
                  </span>
                </div>
                <Chips list={CAN_RECEIVE[selected]} tone="receive" />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}