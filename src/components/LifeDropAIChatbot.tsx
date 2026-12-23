"use client";

import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { api } from "@/lib/api/client";
import Image from "next/image";

const MASCOT = "/LifeDrop AI Mascot Chatbot.png";

const QUESTIONS = [
  "What are the eligibility requirements to donate blood?",
  "How do I create a blood request?",
  "How can I donate blood?",
  "How can I become a volunteer?",
];

type Message = {
  role: "user" | "assistant";
  content: string;
};

// Rendered markdown elements for Dropi's (assistant) messages.
// Kept minimal: headings, bold, italic, paragraphs, bullet/numbered lists,
// and line breaks. Colours inherit from the theme (text-foreground) so the
// output works in both light and dark modes.
const mdComponents: Components = {
  p: ({ children }: React.ComponentProps<"p">) => (
    <p className="mb-3 last:mb-0 mt-0 leading-relaxed">{children}</p>
  ),
  h1: ({ children }: React.ComponentProps<"h1">) => (
    <h2 className="text-lg font-semibold tracking-tight mt-5 mb-2 first:mt-0 leading-tight">
      {children}
    </h2>
  ),
  h2: ({ children }: React.ComponentProps<"h2">) => (
    <h3 className="text-base font-semibold tracking-tight mt-5 mb-2 first:mt-0 leading-tight">
      {children}
    </h3>
  ),
  h3: ({ children }: React.ComponentProps<"h3">) => (
    <h4 className="text-base font-semibold tracking-tight mt-4 mb-2 first:mt-0 leading-tight">
      {children}
    </h4>
  ),
  h4: ({ children }: React.ComponentProps<"h4">) => (
    <h5 className="text-sm font-semibold tracking-tight mt-4 mb-2 first:mt-0 leading-tight">
      {children}
    </h5>
  ),
  h5: ({ children }: React.ComponentProps<"h5">) => (
    <h6 className="text-sm font-semibold tracking-tight mt-4 mb-2 first:mt-0 leading-tight">
      {children}
    </h6>
  ),
  h6: ({ children }: React.ComponentProps<"h6">) => (
    <h6 className="text-xs font-semibold tracking-tight mt-4 mb-2 first:mt-0 leading-tight">
      {children}
    </h6>
  ),
  strong: ({ children }: React.ComponentProps<"strong">) => (
    <strong className="font-semibold">{children}</strong>
  ),
  em: ({ children }: React.ComponentProps<"em">) => (
    <em className="italic">{children}</em>
  ),
  ul: ({ children }: React.ComponentProps<"ul">) => (
    <ul className="list-disc list-inside mb-3 last:mb-0 mt-0 leading-relaxed">
      {children}
    </ul>
  ),
  ol: ({ children }: React.ComponentProps<"ol">) => (
    <ol className="list-decimal list-inside mb-3 last:mb-0 mt-0 leading-relaxed">
      {children}
    </ol>
  ),
  li: ({ children }: React.ComponentProps<"li">) => (
    <li className="mb-1 last:mb-0">{children}</li>
  ),
  br: () => <br />,
};

export function LifeDropAIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, loading, failed, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  async function sendMessage(text: string, history: Message[] = messages) {
    const trimmed = text.trim();

    if (!trimmed || loading) return;

    setMessages([...history, { role: "user", content: trimmed }]);

    setInput("");
    setFailed(null);
    setLoading(true);

    try {
      const res = await api.post<{
        success: boolean;
        data: {
          response: string;
        };
      }>("/ai/chat", {
        message: trimmed,
        conversationHistory: history,
      });

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: res.data.data.response,
        },
      ]);
    } catch (error) {
      console.warn("Dropi request failed:", error);
      setFailed(trimmed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Chat Window */}
      {open && (
        <section
          aria-label="Dropi chat"
          className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] flex-col overflow-hidden rounded-t-2xl border bg-background text-foreground shadow-2xl sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[34rem] sm:max-h-[calc(100dvh-8rem)] sm:w-[23.75rem] sm:rounded-2xl"
        >
          {/* Header */}
          <header className="flex items-center gap-3 bg-rose-600 px-4 py-3 text-white">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
              <Image
                src={MASCOT}
                alt="Dropi"
                width={52}
                height={52}
                className="h-12 w-12 scale-125 object-contain"
              />
            </div>

            <div className="flex-1">
              <h2 className="font-semibold leading-tight">Dropi</h2>
              <p className="text-xs text-rose-100">LifeDrop assistant</p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xl transition-colors hover:bg-white/15"
            >
              ×
            </button>
          </header>

          {/* Messages */}
          <div
            className="flex-1 space-y-3 overflow-y-auto p-4 text-sm"
            aria-live="polite"
          >
            {/* Welcome Message */}
            <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3.5 py-2.5">
              Hi, I’m Dropi. Ask me about donating blood or using LifeDrop.
            </p>

            {/* Quick Questions */}
            {messages.length === 0 && (
              <div className="flex flex-col gap-2 pt-1">
                {QUESTIONS.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(question)}
                    className="rounded-xl border border-rose-200 px-3.5 py-2.5 text-left transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:hover:bg-rose-950"
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}

            {/* Conversation */}
            {messages.map((message, index) => {
              if (message.role === "user") {
                return (
                  <p
                    key={index}
                    className="w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 ml-auto rounded-br-sm bg-rose-600 text-white"
                  >
                    {message.content}
                  </p>
                );
              }

              return (
                <div
                  key={index}
                  className="w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3.5 py-2.5 break-words"
                >
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={mdComponents}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              );
            })}

            {/* Loading */}
            {loading && (
              <div
                role="status"
                aria-label="Dropi is typing"
                className="w-fit max-w-[85%] rounded-tl-sm bg-muted px-3.5 py-2.5 text-muted-foreground"
              >
                <div className="typing-dots">
                  <span className="typing-dot" />
                  <span className="typing-dot" style={{ animationDelay: "0.2s" }} />
                  <span className="typing-dot" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}

            {/* Error and Retry */}
            {failed && (
              <div
                role="alert"
                className="rounded-xl border border-rose-300 p-3 dark:border-rose-900"
              >
                <p>Dropi couldn’t answer just now.</p>

                <button
                  type="button"
                  onClick={() => sendMessage(failed, messages.slice(0, -1))}
                  className="mt-1 font-semibold text-rose-600 hover:text-rose-700"
                >
                  Try again
                </button>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();

              sendMessage(input, failed ? messages.slice(0, -1) : messages);
            }}
            className="flex gap-2 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Message Dropi"
              placeholder="Ask Dropi…"
              maxLength={1000}
              disabled={loading}
              className="min-w-0 flex-1 rounded-full border bg-background px-4 py-2.5 text-base outline-none transition-shadow focus:ring-2 focus:ring-rose-500 disabled:opacity-60 sm:text-sm"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-rose-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </section>
      )}

      {/* Floating Mascot Button */}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close Dropi chat" : "Open Dropi chat"}
        aria-expanded={open}
        className={`fixed bottom-4 right-4 z-40 h-16 w-16 rounded-full bg-transparent p-0 shadow-none transition-transform hover:scale-110 sm:bottom-6 sm:right-6 ${
          open ? "max-sm:hidden" : ""
        }`}
      >
        <Image
          src={MASCOT}
          alt="Open Dropi chat"
          width={80}
          height={80}
          priority
          className="h-full w-full scale-125 object-contain drop-shadow-lg"
        />
      </button>

      <style jsx>{`
        .typing-dots {
          display: flex;
          gap: 6px;
          align-items: center;
        }
        .typing-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: currentColor;
          animation-name: typingBounce;
          animation-duration: 0.6s;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }
        @keyframes typingBounce {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .typing-dot {
            animation-name: none;
          }
        }
      `}</style>
    </>
  );
}



