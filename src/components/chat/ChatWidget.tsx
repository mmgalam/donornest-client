"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FiDroplet,
  FiMessageCircle,
  FiRotateCcw,
  FiSend,
  FiX,
} from "react-icons/fi";

const API = process.env.NEXT_PUBLIC_API_URL;

type Message = { role: "user" | "assistant"; text: string };

const SUGGESTIONS = [
  "Who can donate blood?",
  "How should I prepare before donating?",
  "What happens during donation?",
  "What should I do after donating?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  // নতুন বার্তা এলে নিচে স্ক্রল করা
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  // Escape চাপলে চ্যাট বক্স বন্ধ হবে
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;

    const next: Message[] = [...messages, { role: "user", text: content }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(`${API}/api/chatbot`, { messages: next });
      setMessages([...next, { role: "assistant", text: res.data.reply }]);
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data?.message as string | undefined)
        : undefined;
      setMessages([
        ...next,
        {
          role: "assistant",
          text:
            message ??
            "Sorry, I could not respond right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <div className="no-print fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          aria-label="Blood donation assistant"
          className="flex h-128 max-h-[calc(100vh-7.5rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-base-300/90 bg-base-100 shadow-2xl sm:w-96"
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 bg-primary px-5 py-4 text-primary-content">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <FiDroplet className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate font-display text-base font-bold leading-tight">
                  DonorNest Assistant
                </h2>
                <p className="text-xs text-primary-content/80">
                  Blood donation guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  disabled={loading}
                  className="btn btn-ghost btn-sm btn-square rounded-xl text-primary-content hover:bg-white/15"
                  aria-label="Clear conversation"
                  title="Clear conversation"
                >
                  <FiRotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn btn-ghost btn-sm btn-square rounded-xl text-primary-content hover:bg-white/15"
                aria-label="Close chat"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div
            className="flex-1 space-y-3 overflow-y-auto bg-base-200/55 p-4"
            role="log"
            aria-live="polite"
          >
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-base-300/75 bg-base-100 p-3.5 text-sm leading-relaxed text-base-content shadow-2xs">
              Hi! I can answer general questions about blood donation:
              eligibility, preparation, the donation process, and aftercare. I
              am not a doctor, so please consult a healthcare professional for
              personal medical advice.
            </div>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-primary/25 bg-base-100 px-3.5 py-1.5 text-left text-xs font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary/8"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[88%] whitespace-pre-line rounded-2xl p-3.5 text-sm leading-relaxed shadow-2xs ${
                  m.role === "user"
                    ? "ml-auto rounded-tr-sm bg-primary text-primary-content"
                    : "rounded-tl-sm border border-base-300/75 bg-base-100 text-base-content"
                }`}
              >
                {m.text}
              </div>
            ))}

            {loading && (
              <div className="inline-flex rounded-2xl rounded-tl-sm border border-base-300/75 bg-base-100 px-4 py-3 shadow-2xs">
                <span
                  className="loading loading-dots loading-sm text-primary"
                  aria-label="Assistant is typing"
                />
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-base-300/80 bg-base-100 p-3.5"
          >
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Ask about blood donation..."
                aria-label="Your question"
                className="input input-bordered h-10 flex-1 rounded-2xl border-base-300 bg-base-100 text-sm transition-colors focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="btn btn-primary h-10 w-10 shrink-0 rounded-2xl p-0 shadow-xs"
                aria-label="Send message"
              >
                <FiSend className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-tight text-base-content/55">
              General information only, not medical advice. Please do not share
              personal details.
            </p>
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="btn btn-primary btn-circle h-14 w-14 shadow-lg shadow-primary/25 transition-transform hover:scale-105"
        aria-label={open ? "Close chat" : "Open blood donation assistant"}
        aria-expanded={open}
      >
        {open ? (
          <FiX className="h-6 w-6" />
        ) : (
          <FiMessageCircle className="h-6 w-6" />
        )}
      </button>
    </div>
  );
}