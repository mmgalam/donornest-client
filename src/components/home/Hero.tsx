"use client";
import { useState } from "react";
import Link from "next/link";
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
      ? "border-primary/30 bg-primary/10 text-primary"
      : "border-accent bg-accent/30 text-base-content";

  return (
    <ul className="flex flex-wrap gap-2">
      {list.map((g) => (
        <li
          key={g}
          className={`rounded-lg border px-3 py-1 text-sm font-semibold ${style}`}
        >
          {g}
        </li>
      ))}
    </ul>
  );
}

export default function Hero() {
  const [selected, setSelected] = useState<Group>("O+");

  return (
    <section className="bg-base-100">
      <div className="container-x grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
        {/* বাঁ দিক: heading ও বাটন */}
        <Reveal>
          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Blood, when it is needed, from people nearby.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-base-content/70">
            DonorNest connects donors across Bangladesh&apos;s districts and
            upazilas with patients who need blood. Register once and respond to
            requests in your area.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/register" className="btn btn-primary btn-lg">
              Join as a donor
            </Link>
            <Link href="/search" className="btn btn-outline btn-lg">
              Search Donors
            </Link>
          </div>
        </Reveal>

        {/* ডান দিক: Blood group compatibility টুল */}
        <Reveal
          delay={0.12}
          className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7"
        >
          <h2 className="font-display text-xl font-bold">
            Who can give to whom?
          </h2>
          <p className="mt-1 text-sm text-base-content/70">
            Pick a blood group to see its matches.
          </p>

          <div
            className="mt-5 grid grid-cols-4 gap-2"
            role="group"
            aria-label="Blood group"
          >
            {GROUPS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={selected === g}
                onClick={() => setSelected(g)}
                className={`rounded-lg border py-3 font-display text-lg font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  selected === g
                    ? "border-primary bg-primary text-white"
                    : "border-base-300 bg-base-100 hover:border-primary/50"
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="mt-6 space-y-5" aria-live="polite">
            <div>
              <p className="mb-2 text-sm font-semibold">
                {selected} can give to
              </p>
              <Chips list={CAN_GIVE[selected]} tone="give" />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">
                {selected} can receive from
              </p>
              <Chips list={CAN_RECEIVE[selected]} tone="receive" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
