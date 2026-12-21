"use client";

import Image from "next/image";
import { type Dispatch, type SetStateAction, useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { DUR, EASE } from "@/lib/motion/tokens";
import { formatPrice, subLabel } from "@/lib/presentation";
import type { SearchHit } from "@/lib/search/searchCatalog";

export type AskMessage = { role: "user" | "assistant"; content: string; products?: SearchHit[]; failed?: boolean };

type Props = {
  messages: AskMessage[];
  setMessages: Dispatch<SetStateAction<AskMessage[]>>;
  onPick: (hit: SearchHit) => void;
  onEscape: () => void;
  onUseSearch: () => void;
};

const STARTERS = ["A gift for my dad under $100", "Something for a summer wedding", "A good laptop for work", "Sunglasses that look expensive"];

const ERRORS: Record<string, string> = {
  not_configured: "Ask isn't switched on yet. Search still works.",
  bad_key: "Ask's API key was rejected, so it's off for now. Search still works.",
  rate_limited: "Lots of questions right now. Give it a minute, or use Search.",
  default: "I couldn't answer that just now. Try again, or use Search.",
};

/** The "Ask" side of the search panel: a short conversation that answers with real products. */
export const AskPanel = ({ messages, setMessages, onPick, onEscape, onUseSearch }: Props) => {
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [messages, pending]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const last = log.current?.querySelector("[data-ask-msg]:last-of-type");
      if (last) gsap.from(last, { autoAlpha: 0, y: 14, duration: DUR.sm, ease: EASE.enter });
      const cards = last?.querySelectorAll("[data-ask-pick]");
      if (cards?.length) gsap.from(cards, { autoAlpha: 0, y: 10, duration: DUR.sm, ease: EASE.enter, stagger: 0.06, delay: 0.15 });
    },
    { dependencies: [messages.length], scope: log },
  );

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || pending) return;
    const next: AskMessage[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setDraft("");
    setPending(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Only text goes back to the server; failed replies are left out of the history.
        body: JSON.stringify({ messages: next.filter((m) => !m.failed).map(({ role, content }) => ({ role, content })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((m) => [...m, { role: "assistant", content: ERRORS[data.error] ?? ERRORS.default, failed: true }]);
      } else {
        setMessages((m) => [...m, { role: "assistant", content: data.reply, products: data.products }]);
      }
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: ERRORS.default, failed: true }]);
    } finally {
      setPending(false);
      input.current?.focus();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") onEscape();
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(draft);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={log} className="min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-live="polite" data-testid="ask-log">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-5 py-6 sm:px-8">
          {messages.length === 0 && (
            <div className="flex flex-col gap-5">
              <p className="max-w-[24ch] font-serif text-[32px] leading-[1.05] sm:text-[44px]">
                Tell us what you’re after. <em className="text-ink/60">We’ll find it in the shop.</em>
              </p>
              <ul className="flex flex-wrap gap-2" aria-label="Example questions">
                {STARTERS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => send(s)}
                      className="inline-flex min-h-[40px] items-center border border-hairline px-4 text-[14px] transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-linen"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} data-ask-msg className="self-end max-w-[80%] bg-ink px-4 py-3 text-[15px] leading-relaxed text-linen">
                {m.content}
              </div>
            ) : (
              <div key={i} data-ask-msg data-testid="ask-reply" className="flex max-w-[820px] flex-col gap-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-taupe">Shop.co</span>
                <p className={`font-serif text-[22px] leading-snug sm:text-[26px] ${m.failed ? "text-ink/60" : ""}`}>{m.content}</p>
                {m.failed && (
                  <button type="button" onClick={onUseSearch} className="link-underline w-fit text-[14px]">
                    Use Search instead
                  </button>
                )}
                {m.products && m.products.length > 0 && (
                  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {m.products.map((p) => (
                      <li key={p.id} data-ask-pick>
                        <button type="button" onClick={() => onPick(p)} data-testid="ask-pick" className="group flex w-full flex-col gap-2 text-left">
                          <span className="relative block aspect-[4/5] w-full bg-stone">
                            <Image src={p.thumbnail} alt="" fill sizes="(min-width: 640px) 25vw, 50vw" className="object-contain p-[12%] transition-transform duration-700 ease-enter group-hover:scale-[1.04]" />
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-taupe">{p.brand ?? subLabel(p.category)}</span>
                          <span className="font-serif text-[18px] leading-tight">{p.title}</span>
                          <span className="text-[14px] font-medium tabular-nums">{formatPrice(p.salePrice)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ),
          )}

          {pending && (
            <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-taupe" role="status">
              <span className="flex gap-1" aria-hidden="true">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-1 w-1 animate-pulse rounded-full bg-taupe" style={{ animationDelay: `${d * 160}ms` }} />
                ))}
              </span>
              Looking through the shop…
            </div>
          )}
        </div>
      </div>

      <form
        className="border-t border-hairline"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <div className="mx-auto flex w-full max-w-[1100px] items-end gap-3 px-5 py-4 sm:px-8">
          <label htmlFor="ask-input" className="sr-only">
            Ask the shop
          </label>
          <textarea
            id="ask-input"
            ref={input}
            data-testid="ask-input"
            rows={1}
            maxLength={400}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Ask for anything — “a warm gift under $80”"
            className="max-h-32 min-h-[48px] flex-1 resize-none bg-transparent py-3 text-[17px] outline-none placeholder:text-ink/35"
          />
          <button
            type="submit"
            disabled={pending || !draft.trim()}
            className="min-h-[48px] bg-ink px-6 text-[14px] font-medium text-linen transition-opacity disabled:opacity-30"
          >
            Ask
          </button>
        </div>
        <p className="mx-auto w-full max-w-[1100px] px-5 pb-3 font-mono text-[10px] uppercase tracking-[0.12em] text-taupe sm:px-8">
          Answers come from an AI model and only suggest products in this shop. Check details on the product page.
        </p>
      </form>
    </div>
  );
};
