"use client";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";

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
            "দুঃখিত, এখন উত্তর দিতে পারছি না। একটু পরে আবার চেষ্টা করুন।",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="no-print fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="Blood donation assistant"
          className="flex h-[32rem] max-h-[calc(100vh-7rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-xl sm:w-96"
        >
          <header className="flex items-center justify-between bg-primary px-4 py-3 text-white">
            <div>
              <h2 className="font-display text-lg font-bold">
                DonorNest Assistant
              </h2>
              <p className="text-xs text-white/80">Blood donation basics</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="btn btn-ghost btn-sm btn-square text-white"
              aria-label="Close chat"
            >
              <FiX className="h-5 w-5" />
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto bg-base-200 p-4"
            role="log"
            aria-live="polite"
          >
            <div className="max-w-[85%] rounded-box rounded-tl-sm bg-base-100 p-3 text-sm">
              Hi! I can answer general questions about blood donation:
              eligibility, preparation, the process and aftercare. I am not a
              doctor, so for your own health ask a healthcare professional.
            </div>

            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="rounded-full border border-primary/30 bg-base-100 px-3 py-1 text-left text-xs text-primary hover:bg-primary/10"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] whitespace-pre-line rounded-box p-3 text-sm ${
                  m.role === "user"
                    ? "ml-auto rounded-tr-sm bg-primary text-white"
                    : "rounded-tl-sm bg-base-100"
                }`}
              >
                {m.text}
              </div>
            ))}

            {loading && (
              <div className="max-w-[85%] rounded-box rounded-tl-sm bg-base-100 p-3">
                <span
                  className="loading loading-dots loading-sm text-primary"
                  aria-label="Typing"
                />
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-base-300 bg-base-100 p-3"
          >
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Ask about blood donation..."
                aria-label="Your question"
                className="input input-bordered input-sm flex-1"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="btn btn-primary btn-sm btn-square"
                aria-label="Send"
              >
                <FiSend className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-tight text-base-content/60">
              General information only, not medical advice. Please do not share
              personal details.
            </p>
          </form>
        </section>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="btn btn-primary btn-circle btn-lg shadow-lg"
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
