"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Minus,
  Send,
  Sparkles,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const WELCOME_MESSAGE: Message = {
  role: "assistant",
  content:
    "Hey there! 👋 I'm **AURA 🤖**, your intelligent skin health and research companion.\n\n" +
    "I'm here to help you explore dermatology, understand skin lesions, and discover the science behind **DermaVision AI**.\n\n" +
    "How can I help you today?",
};

const SUGGESTED_QUESTIONS = [
  "What are skin lesions?",
  "What is melanoma?",
  "How does DermaVision AI work?",
  "What is Grad-CAM?",
];

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    WELCOME_MESSAGE,
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const requestRef = useRef<AbortController | null>(null);

  const busyRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, [messages, isLoading, error, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  async function sendMessage(text: string) {
    const trimmed = text.trim();

    if (!trimmed || busyRef.current) return;

    busyRef.current = true;

    const userMessage: Message = {
      role: "user",
      content: trimmed,
    };

    const updatedMessages = [
      ...messages,
      userMessage,
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    const controller = new AbortController();

    requestRef.current = controller;

    const timeout = window.setTimeout(() => {
      controller.abort();
    }, 70000);

    try {
      const history = updatedMessages
        .slice(1)
        .slice(-20)
        .map((message) => ({
          role: message.role,
          content: message.content.slice(0, 4000),
        }));

      while (
        history.length > 0 &&
        history[0].role === "assistant"
      ) {
        history.shift();
      }

      const response = await fetch(
        `${API_URL}/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messages: history,
          }),
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "AURA could not respond. Please try again."
        );
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          "AURA returned an empty response."
        );
      }

      if (!controller.signal.aborted) {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content: data.reply,
          },
        ]);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        setError(
          "The request was interrupted or took too long. Please try again."
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to AURA."
        );
      }
    } finally {
      window.clearTimeout(timeout);

      requestRef.current = null;

      busyRef.current = false;

      setIsLoading(false);

      inputRef.current?.focus();
    }
  }

  function clearConversation() {
    if (busyRef.current) return;

    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setError("");

    inputRef.current?.focus();
  }

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open AURA chatbot"
            className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-full border border-cyan-400/30 bg-slate-950 px-5 py-3 text-white shadow-[0_0_35px_rgba(34,211,238,0.25)]"
          >
            <motion.span
              animate={{
                boxShadow: [
                  "0 0 8px rgba(34,211,238,0.3)",
                  "0 0 24px rgba(139,92,246,0.65)",
                  "0 0 8px rgba(34,211,238,0.3)",
                ],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/30 to-violet-500/30 text-2xl"
            >
              🤖
            </motion.span>

            <div className="text-left">
              <div className="text-sm font-bold tracking-wide text-cyan-300">
                Ask AURA
              </div>

              <div className="text-[10px] text-slate-400">
                AI Knowledge Companion
              </div>
            </div>

            <Sparkles
              size={15}
              className="text-violet-400"
            />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{
              opacity: 0,
              y: 30,
              scale: 0.92,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 30,
              scale: 0.92,
            }}
            transition={{
              type: "spring",
              stiffness: 280,
              damping: 25,
            }}
            aria-label="AURA chatbot"
            className="fixed bottom-4 right-4 z-[100] flex h-[680px] max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[430px] flex-col overflow-hidden rounded-3xl border border-cyan-400/20 bg-[#080f20] text-white shadow-[0_0_70px_rgba(34,211,238,0.15)] sm:bottom-6 sm:right-6"
          >
            <div className="relative shrink-0 overflow-hidden border-b border-white/10 bg-gradient-to-r from-cyan-950/60 via-slate-900 to-violet-950/50 p-4">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{
                    boxShadow: [
                      "0 0 10px rgba(34,211,238,0.2)",
                      "0 0 25px rgba(139,92,246,0.5)",
                      "0 0 10px rgba(34,211,238,0.2)",
                    ],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                  }}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-3xl"
                >
                  🤖
                </motion.div>

                <div className="min-w-0 flex-1">
                  <h2 className="text-xl font-bold tracking-wide text-cyan-300">
                    AURA 🤖
                  </h2>

                  <p className="text-[11px] text-slate-400">
                    Powered by DermaVision AI
                  </p>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isLoading
                          ? "animate-pulse bg-cyan-400"
                          : "bg-emerald-400"
                      }`}
                    />

                    <span className="text-[10px] text-slate-300">
                      {isLoading
                        ? "Thinking..."
                        : "AI Knowledge Companion"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={clearConversation}
                    disabled={isLoading}
                    title="New conversation"
                    aria-label="New conversation"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-cyan-300 disabled:opacity-30"
                  >
                    <RotateCcw size={16} />
                  </button>

                  <button
                    onClick={() => setIsOpen(false)}
                    title="Minimize"
                    aria-label="Minimize chatbot"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <Minus size={18} />
                  </button>

                  <button
                    onClick={() => setIsOpen(false)}
                    title="Close"
                    aria-label="Close chatbot"
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {messages.map((message, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className={`flex items-start gap-2 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-lg">
                      🤖
                    </div>
                  )}

                  <div
                    className={`min-w-0 max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "rounded-tr-sm border border-cyan-400/20 bg-gradient-to-br from-cyan-900/60 to-violet-900/40 text-white"
                        : "rounded-tl-sm border border-white/5 bg-slate-800/60 text-slate-200"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="mb-2 text-[11px] font-semibold text-cyan-300">
                        AURA 🤖
                      </div>
                    )}

                    {message.role === "user" ? (
                      <p className="whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                    ) : (
                      <div className="break-words [&_p]:mb-2 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-cyan-200 [&_h1]:mb-2 [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:font-bold [&_h3]:text-cyan-200 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:mb-1 [&_code]:rounded [&_code]:bg-slate-950 [&_code]:px-1 [&_code]:text-violet-300 [&_table]:block [&_table]:overflow-x-auto [&_td]:border [&_td]:border-slate-700 [&_td]:p-2 [&_th]:border [&_th]:border-slate-700 [&_th]:p-2">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            a: ({ children }) => (
                              <span>{children}</span>
                            ),
                            img: () => null,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {messages.length === 1 && !isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-2 pl-10"
                >
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Suggested questions
                  </p>

                  {SUGGESTED_QUESTIONS.map(
                    (question) => (
                      <motion.button
                        key={question}
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          sendMessage(question)
                        }
                        className="flex w-full items-center justify-between gap-2 rounded-xl border border-cyan-400/10 bg-cyan-400/5 px-3 py-2.5 text-left text-xs text-cyan-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10"
                      >
                        {question}

                        <ArrowUpRight
                          size={13}
                          className="shrink-0"
                        />
                      </motion.button>
                    )
                  )}
                </motion.div>
              )}

              <AnimatePresence>
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    aria-label="AURA is thinking"
                    className="flex items-start gap-2"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-lg">
                      🤖
                    </div>

                    <div className="rounded-2xl rounded-tl-sm border border-white/5 bg-slate-800/60 px-4 py-3">
                      <div className="mb-3 text-[11px] font-semibold text-cyan-300">
                        AURA 🤖
                      </div>

                      <div className="flex items-center gap-2 py-1">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={{
                              y: [0, -6, 0],
                              opacity: [0.4, 1, 0.4],
                            }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              delay: dot * 0.15,
                              ease: "easeInOut",
                            }}
                            className={`h-2.5 w-2.5 rounded-full ${
                              dot === 0
                                ? "bg-cyan-400"
                                : dot === 1
                                  ? "bg-indigo-400"
                                  : "bg-violet-400"
                            }`}
                          />
                        ))}
                      </div>

                      <p className="mt-2 text-[10px] text-slate-400">
                        AURA is thinking...
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-xs text-red-300"
                >
                  <AlertCircle
                    size={16}
                    className="shrink-0"
                  />

                  <span>{error}</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="shrink-0 border-t border-white/10 bg-slate-950/60 p-3">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage(input);
                }}
                className="flex items-end gap-2 rounded-2xl border border-white/10 bg-slate-900/80 p-2 transition focus-within:border-cyan-400/40"
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) =>
                    setInput(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  placeholder="Ask AURA anything..."
                  aria-label="Message AURA"
                  rows={1}
                  maxLength={4000}
                  className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
                />

                <motion.button
                  type="submit"
                  disabled={
                    isLoading || !input.trim()
                  }
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Send size={17} />
                </motion.button>
              </form>

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <ShieldCheck
                  size={12}
                  className="shrink-0 text-cyan-400/70"
                />

                <p className="text-[10px] text-slate-500">
                  AI-powered education · Not a medical diagnosis
                </p>
              </div>

              <p className="mt-1 text-center text-[10px] leading-relaxed text-slate-500">
                Messages are sent to Google Gemini.
                Do not share confidential or personal medical information.
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}