"use client";

import { Product } from "@/app/interfaces/product";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { SplitReveal } from "@/lib/motion/SplitReveal";
import { DUR, EASE, STAGGER } from "@/lib/motion/tokens";
import { groupOf, subLabel } from "@/lib/presentation";
import { useRef } from "react";
import ProductCard from "./productCard";

interface RelatedProductsProps {
  products: Product[];
  category: string;
}

/** "From the same shelf": same plates as the listing, revealed as the row scrolls in. */
const RelatedProducts = ({ products, category }: RelatedProductsProps) => {
  const root = useRef<HTMLElement>(null);
  const group = groupOf(category);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // The frames start closed via globals.css ([data-reveal]).
      const frames = gsap.utils.toArray<HTMLElement>("[data-plate-frame]");
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 80%",
        once: true,
        onEnter: () =>
          gsap.fromTo(frames, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.lg, ease: EASE.move, stagger: STAGGER.items }),
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-reveal="frames" className="mx-auto w-full max-w-[1440px] px-5 pb-24 sm:px-8 lg:px-10" aria-labelledby="related-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-t border-ink pt-6">
        <SplitReveal as="h2" id="related-heading" className="font-serif text-[40px] leading-none lg:text-[56px]">
          From the same shelf
        </SplitReveal>
        {group && (
          <TransitionLink href={`/all-products/${group}?sub=${category}`} label={subLabel(category)} className="eyebrow link-underline text-ink">
            All {subLabel(category)} →
          </TransitionLink>
        )}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
};

export default RelatedProducts;
