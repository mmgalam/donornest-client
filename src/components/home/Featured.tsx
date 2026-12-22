import Link from "next/link";
import { FiArrowRight, FiCheck, FiClipboard } from "react-icons/fi";
import Reveal from "@/components/motion/Reveal";

const STEPS = [
  {
    title: "Register with your blood group",
    text: "Add your district and upazila so people nearby can find you.",
  },
  {
    title: "Post or answer a request",
    text: "Create a request with the hospital and date, or open a pending request near you.",
  },
  {
    title: "Confirm the donation",
    text: "Once a donor confirms, the request moves from pending to in progress, then to done.",
  },
];

const CHECKS = [
  "You feel healthy and are usually between 18 and 60 years old",
  "You weigh at least 50 kg",
  "It has been at least 4 months since your last donation",
  "You have eaten and drunk water before donating",
];

export default function Featured() {
  return (
    <section className="border-b border-base-300/70 bg-base-200/70 py-16 lg:py-24">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* বাঁ দিক: ৩ ধাপের প্রক্রিয়া */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            How It Works
          </span>

          <h2 className="section-title mt-3">
            From request to donation in three steps
          </h2>
          <p className="section-sub">
            No phone-call chains. Everything about a request stays in one place.
          </p>

          <ol className="mt-8 space-y-5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-15 left-10 hidden h-[calc(100%-1.25rem)] w-px bg-base-300 sm:block"
                  />
                )}
                <Reveal
                  delay={i * 0.1}
                  className="flex gap-4 rounded-2xl border border-base-300/80 bg-base-100 p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm"
                >
                  <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-content shadow-xs">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-base-content">
                      {s.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-base-content/70">
                      {s.text}
                    </p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {/* ডান দিক: Before you donate চেকলিস্ট */}
        <Reveal
          delay={0.15}
          className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs lg:col-span-5"
        >
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <div className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FiClipboard className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-base-content">
                  Before you donate
                </h3>
                <p className="text-xs text-base-content/60">
                  Quick donor eligibility checklist
                </p>
              </div>
            </div>

            <ul className="mt-6 space-y-3.5">
              {CHECKS.map((c) => (
                <li
                  key={c}
                  className="flex items-start gap-3 text-sm leading-relaxed text-base-content/85"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/12 text-primary">
                    <FiCheck className="h-3.5 w-3.5" />
                  </span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-base-300/70 pt-5">
              <p className="text-xs leading-relaxed text-base-content/65">
                This is a general guide. Ask a doctor or your nearest blood bank
                about your own case.
              </p>
              <Link
                href="/donation-requests"
                className="btn btn-outline btn-sm mt-4 h-10 gap-2 rounded-2xl border-base-300 px-4 whitespace-nowrap hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
              >
                <span>Browse pending requests</span>
                <FiArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}