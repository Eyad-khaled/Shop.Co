"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, ScrollSmoother, useGSAP } from "@/lib/motion/gsap";
import { usePageTransition } from "@/lib/motion/PageTransition";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { DUR, EASE } from "@/lib/motion/tokens";
import { formatPrice, subLabel } from "@/lib/presentation";
import type { SearchHit, SearchResult } from "@/lib/search/searchCatalog";
import { AskPanel, type AskMessage } from "./AskPanel";

const SUGGESTIONS = ["Watches", "Sunglasses", "Laptops", "Dresses", "Sofa", "Shoes under 100"];

type Status = "idle" | "loading" | "done" | "error";

/**
 * Site search. A trigger button for the nav plus a full-screen panel, portalled out of the smooth
 * scroll content. Opens with the button, Ctrl/⌘ K or "/". Arrow keys move through results and
 * Enter opens one; Escape closes.
 */
export const SearchOverlay = () => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState<"search" | "ask">("search");
  // The conversation survives closing and reopening the panel.
  const [askMessages, setAskMessages] = useState<AskMessage[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const navigate = usePageTransition();
  const listId = useId();

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);

  // Keyboard shortcuts to open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // While open: freeze page scrolling and focus the field.
  useEffect(() => {
    if (!open) return;
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);
    document.documentElement.style.overflow = "hidden";
    const id = requestAnimationFrame(() => {
      if (mode === "search") input.current?.focus();
    });
    return () => {
      cancelAnimationFrame(id);
      smoother?.paused(false);
      document.documentElement.style.overflow = "";
    };
  }, [open, mode]);

  // Debounced search; a newer query cancels the request in flight.
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResult(null);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    const id = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        setResult((await res.json()) as SearchResult);
        setActive(0);
        setStatus("done");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    }, 140);
    return () => {
      clearTimeout(id);
      controller.abort();
    };
  }, [query]);

  // Panel slides down; results rise in.
  useGSAP(
    () => {
      if (!open || prefersReducedMotion()) return;
      gsap.from(panel.current, { yPercent: -100, duration: DUR.md, ease: EASE.move });
      gsap.from("[data-search-fade]", { autoAlpha: 0, y: 12, duration: DUR.sm, ease: EASE.enter, delay: 0.3, stagger: 0.05 });
    },
    { dependencies: [open], scope: panel },
  );
  useGSAP(
    () => {
      if (!open || status !== "done" || prefersReducedMotion()) return;
      gsap.from("[data-search-hit]", { autoAlpha: 0, y: 10, duration: DUR.sm, ease: EASE.enter, stagger: 0.03 });
    },
    { dependencies: [result, open], scope: panel },
  );

  const hits: SearchHit[] = result?.hits ?? [];

  const go = (hit: SearchHit) => {
    setOpen(false);
    navigate(`/product/${hit.id}`, hit.title);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown" && hits.length) {
      e.preventDefault();
      setActive((i) => (i + 1) % hits.length);
    } else if (e.key === "ArrowUp" && hits.length) {
      e.preventDefault();
      setActive((i) => (i - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter" && hits[active]) {
      e.preventDefault();
      go(hits[active]);
    }
  };

  const priceNote =
    result?.maxPrice !== undefined || result?.minPrice !== undefined
      ? [result.minPrice !== undefined && `over ${formatPrice(result.minPrice)}`, result.maxPrice !== undefined && `under ${formatPrice(result.maxPrice)}`]
          .filter(Boolean)
          .join(", ")
      : null;

  return (
    <>
      <button
        ref={trigger}
        type="button"
        data-nav-item
        data-testid="search-open"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="flex min-h-[44px] items-center gap-2"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <circle cx="7" cy="7" r="5.5" />
          <path d="M11 11l4 4" />
        </svg>
        <span className="sr-only lg:not-sr-only">Search</span>
        <kbd className="hidden border border-hairline px-1.5 font-mono text-[10px] text-taupe xl:inline">⌘K</kbd>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-label="Search the shop">
            <button type="button" aria-label="Close search" tabIndex={-1} onClick={close} className="absolute inset-0 cursor-default bg-ink/40" />
            <div ref={panel} className="relative flex max-h-[100dvh] flex-col border-b border-ink bg-linen">
              <div className="mx-auto w-full max-w-[1100px] px-5 pt-6 sm:px-8 lg:pt-10">
                <div className="flex items-center justify-between" data-search-fade>
                  <div role="tablist" aria-label="Search or ask" className="flex gap-1">
                    {(["search", "ask"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        role="tab"
                        data-testid={`mode-${m}`}
                        aria-selected={mode === m}
                        onClick={() => setMode(m)}
                        className={`min-h-[36px] px-3 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-300 ${
                          mode === m ? "bg-ink text-linen" : "text-taupe hover:text-ink"
                        }`}
                      >
                        {m === "search" ? "Search" : "Ask Ai✦"}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={close} className="-mr-2 min-h-[44px] px-2 font-mono text-[11px] uppercase tracking-[0.14em]">
                    Close <span className="text-taupe">Esc</span>
                  </button>
                </div>
                {mode === "search" && (
                <>
                <input
                  ref={input}
                  data-testid="search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onInputKey}
                  placeholder="Try “sunglasses under 50”"
                  role="combobox"
                  aria-expanded={hits.length > 0}
                  aria-controls={listId}
                  aria-activedescendant={hits[active] ? `${listId}-${hits[active].id}` : undefined}
                  aria-autocomplete="list"
                  className="mt-2 w-full border-b border-ink bg-transparent pb-3 font-serif text-[36px] leading-tight outline-none placeholder:text-ink/25 sm:text-[52px] lg:text-[64px] [&::-webkit-search-cancel-button]:hidden"
                />
                <div className="flex min-h-[40px] items-center justify-between py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-taupe" aria-live="polite">
                  <span>
                    {status === "loading" && "Searching…"}
                    {status === "error" && "Search is unavailable right now"}
                    {status === "done" && `${hits.length} ${hits.length === 1 ? "result" : "results"}${priceNote ? ` · ${priceNote}` : ""}`}
                    {status === "idle" && "Search by name, brand, category or price"}
                  </span>
                  {hits.length > 0 && <span className="hidden sm:inline">↑ ↓ to move · Enter to open</span>}
                </div>
                </>
                )}
              </div>

              {mode === "ask" && (
                <div className="flex h-[calc(100dvh-90px)] flex-col lg:h-[calc(100dvh-110px)]">
                  <AskPanel
                    messages={askMessages}
                    setMessages={setAskMessages}
                    onPick={go}
                    onEscape={close}
                    onUseSearch={() => setMode("search")}
                  />
                </div>
              )}

              {mode === "search" && (
              <div className="overflow-y-auto overscroll-contain">
                <div className="mx-auto w-full max-w-[1100px] px-5 pb-8 sm:px-8">
                  {status === "idle" && (
                    <ul className="flex flex-wrap gap-2 pt-2" data-search-fade aria-label="Suggestions">
                      {SUGGESTIONS.map((s) => (
                        <li key={s}>
                          <button
                            type="button"
                            onClick={() => setQuery(s)}
                            className="inline-flex min-h-[40px] items-center border border-hairline px-4 text-[14px] transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-linen"
                          >
                            {s}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  {status === "done" && hits.length === 0 && (
                    <p className="py-8 font-serif text-[28px] leading-tight">
                      Nothing for “{query.trim()}”. <em className="text-ink/60">Try a brand or a category.</em>
                    </p>
                  )}

                  {hits.length > 0 && (
                    <ul id={listId} role="listbox" aria-label="Results" className="divide-y divide-hairline">
                      {hits.map((hit, i) => (
                        <li
                          key={hit.id}
                          id={`${listId}-${hit.id}`}
                          role="option"
                          aria-selected={i === active}
                          data-search-hit
                          data-testid="search-hit"
                          onMouseEnter={() => setActive(i)}
                          onClick={() => go(hit)}
                          className={`flex cursor-pointer items-center gap-4 py-3 transition-colors duration-200 ${i === active ? "bg-stone/70" : ""}`}
                        >
                          <span className="relative h-16 w-14 shrink-0 bg-stone">
                            <Image src={hit.thumbnail} alt="" fill sizes="56px" className="object-contain p-1.5" />
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate font-serif text-[20px] leading-tight sm:text-[24px]">{hit.title}</span>
                            <span className="truncate font-mono text-[11px] uppercase tracking-[0.1em] text-taupe">
                              {[hit.brand, subLabel(hit.category)].filter(Boolean).join(" · ")}
                            </span>
                          </span>
                          <span className="shrink-0 text-right tabular-nums">
                            <span className="block text-[15px] font-medium">{formatPrice(hit.salePrice)}</span>
                            {hit.salePrice < hit.price && <span className="block text-[12px] text-taupe line-through">{formatPrice(hit.price)}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
