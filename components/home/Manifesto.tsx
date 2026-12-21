"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";

type Stat = { value: number; label: string };
type Props = { stats: Stat[] };

const COPY =
  "We edit the catalogue down to the pieces worth keeping — clothes, objects and quiet tech — and lay them out like the pages of a lookbook. Chosen slowly, kept for years.";

/** A short statement that brightens word by word as it scrolls through, with the catalogue in numbers. */
export const Manifesto = ({ stats }: Props) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-manifesto]", { type: "words", aria: "auto" });
        // Hidden by globals.css until split, so the words never show at full strength first.
        gsap.set("[data-manifesto]", { visibility: "visible" });
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: "[data-manifesto]", start: "top 80%", end: "bottom 45%", scrub: 0.8 },
          },
        );

        // Numbers count up once, when the row comes into view.
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const counter = { value: 0 };
          // Show the starting value now, or the final number would jump back to 0 when the count begins.
          el.textContent = "0";
          gsap.to(counter, {
            value: target,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = String(Math.round(counter.value));
            },
          });
        });
        return () => {
          split.revert();
          gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => (el.textContent = el.dataset.count ?? ""));
        };
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-manifesto]", { visibility: "visible" });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="About Shop.co" className="mx-auto w-full max-w-[1440px] px-5 py-24 sm:px-8 lg:px-10 lg:py-40">
      <p className="eyebrow mb-8">The idea</p>
      <p data-manifesto className="max-w-[22ch] font-serif text-[36px] leading-[1.04] tracking-[-0.015em] sm:text-[52px] lg:max-w-[26ch] lg:text-[76px]">
        {COPY}
      </p>
      <dl className="mt-16 grid grid-cols-2 gap-y-8 border-t border-hairline pt-8 sm:grid-cols-4 lg:mt-24">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-2">
            <dt className="order-2 font-mono text-[11px] uppercase tracking-[0.14em] text-taupe">{s.label}</dt>
            <dd data-count={s.value} className="order-1 font-serif text-[48px] leading-none tabular-nums lg:text-[64px]">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
