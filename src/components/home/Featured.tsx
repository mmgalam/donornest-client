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
    <section className="bg-base-200 py-16 lg:py-24">
      <div className="container-x grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="section-title">From request to donation in three steps</h2>
          <p className="section-sub">
            No phone-call chains. Everything about a request stays in one place.
          </p>

          <ol className="mt-8 space-y-6">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 0.1} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-display font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold">{s.title}</h3>
                    <p className="mt-1 text-base-content/70">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        <div className="self-start rounded-box border border-base-300 bg-base-100 p-6 sm:p-8">
          <h3 className="font-display text-xl font-bold">Before you donate</h3>
          <ul className="mt-5 space-y-3">
            {CHECKS.map((c) => (
              <li key={c} className="flex gap-3">
                <svg
                  viewBox="0 0 20 20"
                  className="mt-1 h-4 w-4 shrink-0 text-primary"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 13.2 4.8 10l-1.1 1.1L8 15.4l8.3-8.3-1.1-1.1z" />
                </svg>
                <span>{c}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-base-300 pt-4 text-sm text-base-content/60">
            This is a general guide. Ask a doctor or your nearest blood bank about your own case.
          </p>
        </div>
      </div>
    </section>
  );
}