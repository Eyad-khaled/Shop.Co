"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { SplitReveal } from "@/lib/motion/SplitReveal";
import { DUR, EASE } from "@/lib/motion/tokens";
import { ISSUES, subLabel } from "@/lib/presentation";

export type ShopCategory = { name: string; img: string; alt: string; count: number; subs: string[] };
type Props = { categories: ShopCategory[]; total: number };

/** The shop index: one large plate per category, with its subcategories as shortcuts. */
export const ShopIndex = ({ categories, total }: Props) => {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Frames start closed and photos zoomed via globals.css, so nothing shows before this runs.
        const frames = gsap.utils.toArray<HTMLElement>("[data-index-frame]");
        ScrollTrigger.batch(frames, {
          start: "top 92%",
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(batch, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.lg, ease: EASE.move, stagger: 0.12 });
            gsap.fromTo(batch.map((f) => f.querySelector("[data-index-zoom]")), { scale: 1.15 }, { scale: 1, duration: 1.6, ease: EASE.enter, stagger: 0.12 });
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:px-10">
      <header className="flex flex-col gap-4 py-10 lg:py-14">
        <p className="eyebrow">Shop / {String(categories.length).padStart(2, "0")} categories — {total} pieces</p>
        <SplitReveal as="h1" trigger="mount" className="font-serif text-[64px] leading-[0.88] tracking-[-0.02em] sm:text-[96px] lg:text-[140px]">
          Everything
        </SplitReveal>
      </header>

      <ul className="grid grid-cols-1 gap-x-6 gap-y-16 border-t border-ink pt-8 md:grid-cols-2">
        {categories.map((c) => (
          <li key={c.name} className="group flex flex-col gap-5">
            <TransitionLink href={`/all-products/${c.name}`} label={c.name} className="flex flex-col gap-5">
              <div data-index-frame className="relative aspect-[4/3] overflow-hidden bg-stone">
                {/* Zoomed by the reveal; the photo inside keeps its own hover zoom. */}
                <div data-index-zoom className="absolute inset-0">
                  <Image
                    src={c.img}
                    alt={c.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-enter group-hover:scale-[1.03]"
                  />
                </div>
                <span className="absolute left-4 top-4 bg-linen/85 px-2 py-1 font-mono text-[11px] tracking-[0.12em]">
                  {ISSUES[c.name]?.no}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-serif text-[48px] capitalize leading-none lg:text-[64px]">{c.name}</h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-taupe">{c.count} pieces</span>
              </div>
              <p className="font-serif text-[22px] italic leading-tight text-ink/75">{ISSUES[c.name]?.line}</p>
            </TransitionLink>
            <ul className="flex flex-wrap gap-2" aria-label={`${c.name} subcategories`}>
              {c.subs.map((sub) => (
                <li key={sub}>
                  <TransitionLink
                    href={`/all-products/${c.name}?sub=${sub}`}
                    label={subLabel(sub)}
                    className="inline-flex min-h-[36px] items-center border border-hairline px-3 text-[13px] transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-linen"
                  >
                    {subLabel(sub)}
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};
