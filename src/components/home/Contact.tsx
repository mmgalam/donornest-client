"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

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
    <section id="contact" className="bg-base-100 py-16 lg:py-24">
      <div className="container-x grid gap-12 lg:grid-cols-2">
        <div>
          <h2 className="section-title">Contact us</h2>
          <p className="section-sub">
            Questions about a request, or want to partner with us? Send a message or call.
          </p>

          <ul className="mt-8 space-y-5">
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FiPhone className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm text-base-content/60">Phone</p>
                <a href="tel:+8801700000000" className="font-semibold hover:text-primary">
                  +880 1700-000000
                </a>
              </div>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FiMail className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm text-base-content/60">Email</p>
                <a href="mailto:help@donornest.com" className="font-semibold hover:text-primary">
                  help@donornest.com
                </a>
              </div>
            </li>
            <li className="flex items-center gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <FiMapPin className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm text-base-content/60">Office</p>
                <p className="font-semibold">Panchagarh, Bangladesh</p>
              </div>
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-box border border-base-300 bg-base-100 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="name" required placeholder="Your name" className="input input-bordered w-full" />
            <input name="email" type="email" required placeholder="Your email" className="input input-bordered w-full" />
          </div>
          <input name="subject" required placeholder="Subject" className="input input-bordered w-full" />
          <textarea name="message" required rows={5} placeholder="How can we help?" className="textarea textarea-bordered w-full" />
          <button disabled={sending} className="btn btn-primary w-full">
            {sending ? "Sending..." : "Send message"}
          </button>
        </form>
      </div>
    </section>
  );
}