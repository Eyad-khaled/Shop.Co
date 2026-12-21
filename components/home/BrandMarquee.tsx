"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";

type Props = { brands: string[] };

/**
 * A slow, endless line of the brands in the catalogue. It drifts at reading pace, eases to a stop
 * on hover, and is a static list under reduced motion.
 */
export const BrandMarquee = ({ brands }: Props) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = root.current?.querySelector<HTMLElement>("[data-track]");
        if (!track) return;
        // The track holds the list twice, so moving it by half its width loops seamlessly.
        const loop = gsap.to(track, { xPercent: -50, duration: brands.length * 5, ease: "none", repeat: -1 });
        const slow = () => gsap.to(loop, { timeScale: 0, duration: 0.8, ease: "power2.out", overwrite: true });
        const resume = () => gsap.to(loop, { timeScale: 1, duration: 0.8, ease: "power2.in", overwrite: true });
        track.addEventListener("mouseenter", slow);
        track.addEventListener("mouseleave", resume);
        return () => {
          track.removeEventListener("mouseenter", slow);
          track.removeEventListener("mouseleave", resume);
        };
      });
    },
    { scope: root, dependencies: [brands.length] },
  );

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {brands.map((b) => (
        <li key={b} className="flex items-center whitespace-nowrap font-serif text-[44px] leading-none lg:text-[72px]">
          <span className="px-6 lg:px-10">{b}</span>
          <span aria-hidden="true" className="font-mono text-[14px] text-taupe">✦</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section ref={root} aria-label="Brands in the shop" className="overflow-hidden border-y border-hairline py-10 lg:py-14">
      <div data-track className="flex w-max motion-reduce:w-full motion-reduce:flex-wrap">
        {row(false)}
        <div className="motion-reduce:hidden">{row(true)}</div>
      </div>
    </section>
  );
};
