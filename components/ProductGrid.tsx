"use client";

import { Product } from "@/app/interfaces/product";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";
import { DUR, EASE, STAGGER } from "@/lib/motion/tokens";
import { useRef } from "react";
import ProductCard from "./productCard";

interface ProductGridProps {
  products: Product[];
  /** Changes whenever filters, sort or page change, so the new cards get their own reveal. */
  revealKey: string;
}

/**
 * Listing grid: one large feature plate, then standard plates (a 6-item page reads as
 * 1 feature + 5). Cards reveal in batches as they enter the viewport: the image frame opens
 * upward and the caption rises. Only transform and clip-path animate.
 */
const ProductGrid = ({ products, revealKey }: ProductGridProps) => {
  const root = useRef<HTMLDivElement>(null);
  const withFeature = products.length >= 3;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Starting poses are set in globals.css ([data-reveal]), so cards are already hidden on first paint.
      const plates = gsap.utils.toArray<HTMLElement>("[data-plate]");
      ScrollTrigger.batch(plates, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch.map((p) => p.querySelector("[data-plate-frame]")),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.lg, ease: EASE.move, stagger: STAGGER.items },
          );
          gsap.fromTo(
            batch.map((p) => p.querySelector("[data-plate-text]")),
            { y: 16, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: DUR.md, ease: EASE.enter, stagger: STAGGER.items, delay: 0.25 },
          );
        },
      });
    },
    { scope: root, dependencies: [revealKey], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      data-reveal="frames captions"
      className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14"
    >
      {products.map((p, i) => (
        <div key={p.id} className={`product ${withFeature && i === 0 ? "col-span-2 lg:row-span-2" : ""}`}>
          <ProductCard product={p} feature={withFeature && i === 0} priority={i < 3} />
        </div>
      ))}
    </div>
  );
};

export default ProductGrid;
