"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiMail, FiMapPin, FiPhone, FiSend } from "react-icons/fi";

const CONTACT_ITEMS = [
  {
    label: "Phone",
    value: "+880 1700-000000",
    href: "tel:+8801700000000",
    Icon: FiPhone,
  },
  {
    label: "Email",
    value: "help@donornest.com",
    href: "mailto:help@donornest.com",
    Icon: FiMail,
  },
  {
    label: "Office",
    value: "Panchagarh, Bangladesh",
    href: null,
    Icon: FiMapPin,
  },
];

const inputClass =
  "input input-bordered h-11 w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none";

const textareaClass =
  "textarea textarea-bordered w-full rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none";

export default function Contact() {
  const [sending, setSending] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);

    // এখন শুধু UI। চাইলে পরে এটি server-এ পাঠানোর ব্যবস্থা করা যাবে
    setTimeout(() => {
      toast.success("Message sent. We will get back to you soon.");
      form.reset();
      setSending(false);
    }, 600);
  };

  return (
    <section
      id="contact"
      className="border-b border-base-300/70 bg-base-100 py-16 lg:py-24"
    >
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        {/* বাঁ দিক: তথ্য */}
        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Get in Touch
          </span>

          <h2 className="section-title mt-3">Contact us</h2>
          <p className="section-sub">
            Questions about a donation request, or want to partner with us? Send
            a message or call directly.
          </p>

          <ul className="mt-8 space-y-3.5">
            {CONTACT_ITEMS.map(({ label, value, href, Icon }) => (
              <li
                key={label}
                className="flex items-center gap-4 rounded-2xl border border-base-300/80 bg-base-200/40 p-4 transition-colors hover:border-primary/35"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-base-content/55">
                    {label}
                  </p>
                  {href ? (
                    <a
                      href={href}
                      className="mt-0.5 block truncate font-semibold text-base-content transition-colors hover:text-primary"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="mt-0.5 truncate font-semibold text-base-content">
                      {value}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* ডান দিক: ফর্ম */}
        <div className="relative overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs lg:col-span-7">
          <div className="h-1 w-full bg-linear-to-r from-primary via-primary/60 to-transparent" />

          <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-8">
            <fieldset disabled={sending} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium text-base-content/85"
                  >
                    Your name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    autoComplete="name"
                    required
                    placeholder="e.g. Mahmudul Hasan"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium text-base-content/85"
                  >
                    Your email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium text-base-content/85"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  required
                  placeholder="Blood request help or partnership"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-base-content/85"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={5}
                  placeholder="How can we help?"
                  className={textareaClass}
                />
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={sending}
              className="btn btn-primary mt-2 h-11 w-full gap-2 whitespace-nowrap rounded-2xl shadow-xs"
            >
              <FiSend className="h-4 w-4" />
              <span>{sending ? "Sending..." : "Send message"}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}