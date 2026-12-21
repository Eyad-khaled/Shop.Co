"use client";

import { useRef } from "react";
import { Product } from "@/app/interfaces/product";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { SplitReveal } from "@/lib/motion/SplitReveal";
import { DUR, EASE } from "@/lib/motion/tokens";
import ProductCard from "../productCard";

type Props = { products: Product[] };

/** The best-rated pieces from each chapter, revealed row by row. */
export const Selection = ({ products }: Props) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Starting poses are set in globals.css ([data-reveal]), so cards are already hidden on first paint.
        const plates = gsap.utils.toArray<HTMLElement>("[data-plate]");
        ScrollTrigger.batch(plates, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => {
            gsap.fromTo(batch.map((p) => p.querySelector("[data-plate-frame]")), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.lg, ease: EASE.move, stagger: 0.1 });
            gsap.fromTo(batch.map((p) => p.querySelector("[data-plate-text]")), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: DUR.md, ease: EASE.enter, stagger: 0.1, delay: 0.3 });
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-reveal="frames captions" aria-labelledby="selection-heading" className="mx-auto w-full max-w-[1440px] px-5 py-24 sm:px-8 lg:px-10 lg:py-36">
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-ink pt-6">
        <div>
          <p className="eyebrow">Best rated, by chapter</p>
          <SplitReveal as="h2" id="selection-heading" className="mt-3 font-serif text-[48px] leading-[0.95] lg:text-[80px]">
            The selection
          </SplitReveal>
        </div>
        <TransitionLink href="/all-products/clothes?sort=rating-desc" label="Top rated" className="eyebrow link-underline text-ink">
          All top rated →
        </TransitionLink>
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};
