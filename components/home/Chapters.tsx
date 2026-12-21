"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { ISSUES } from "@/lib/presentation";

export type Chapter = { name: string; img: string; alt: string; count: number };
type Props = { chapters: Chapter[] };

const ArrowLink = ({ name }: { name: string }) => (
  <TransitionLink href={`/all-products/${name}`} label={name} className="group inline-flex min-h-[44px] items-center gap-3 text-[15px] font-medium">
    <span className="link-underline">Shop {name}</span>
    <svg width="18" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" className="transition-transform duration-500 ease-move group-hover:translate-x-1">
      <path d="M1 5h14M11 1l4 4-4 4" />
    </svg>
  </TransitionLink>
);

/**
 * The four categories as chapters. On desktop the section pins and each chapter's photograph
 * wipes up over the last while its text crossfades. On mobile, and with reduced motion, the
 * chapters simply stack. Keeps id="categories" so the nav's Shop link still scrolls here.
 */
export const Chapters = ({ chapters }: Props) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const photos = gsap.utils.toArray<HTMLElement>("[data-ch-photo]");
        const texts = gsap.utils.toArray<HTMLElement>("[data-ch-text]");
        const ticks = gsap.utils.toArray<HTMLElement>("[data-ch-tick]");
        const steps = photos.length - 1;

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: "[data-ch-stage]",
            start: "top top+=64",
            end: `+=${steps * 90}%`,
            pin: true,
            // Content lives inside ScrollSmoother, which may not exist yet when this runs.
            pinType: "transform",
            scrub: 1,
            snap: { snapTo: 1 / steps, duration: { min: 0.3, max: 0.8 }, delay: 0.15, ease: "power2.inOut" },
          },
        });

        for (let i = 1; i <= steps; i++) {
          const at = i - 1;
          tl.fromTo(photos[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut", immediateRender: false }, at)
            .fromTo(photos[i].querySelector("img"), { scale: 1.18 }, { scale: 1, duration: 1, ease: "power2.out", immediateRender: false }, at)
            .to(photos[i - 1].querySelector("img"), { scale: 1.08, yPercent: -4, duration: 1 }, at)
            .to(texts[i - 1], { autoAlpha: 0, y: -40, duration: 0.4 }, at + 0.1)
            .fromTo(texts[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.45, immediateRender: false }, at + 0.5)
            .fromTo(ticks[i], { scaleX: 0 }, { scaleX: 1, duration: 1 }, at);
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="categories" aria-labelledby="chapters-heading" className="w-full">
      <div className="mx-auto flex max-w-[1440px] items-baseline justify-between gap-4 border-t border-ink px-5 pt-6 sm:px-8 lg:px-10">
        <h2 id="chapters-heading" className="eyebrow text-ink">The chapters</h2>
        <span className="eyebrow">Four categories</span>
      </div>

      {/* Desktop: pinned stage. */}
      <div data-ch-stage className="hidden h-[calc(100vh-64px)] lg:block lg:motion-reduce:hidden">
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-12 gap-14 px-10 py-10">
          <div className="relative col-span-5 flex flex-col justify-between">
            <div className="relative flex-1">
              {chapters.map((c, i) => (
                <div key={c.name} data-ch-text className={`absolute inset-0 flex flex-col justify-center gap-6 ${i === 0 ? "" : "invisible opacity-0"}`}>
                  <span className="font-mono text-[12px] tracking-[0.14em] text-taupe">Chapter {ISSUES[c.name]?.no}</span>
                  <h3 className="font-serif text-[clamp(64px,7.5vw,120px)] capitalize leading-[0.9] tracking-[-0.02em]">{c.name}</h3>
                  <p className="max-w-[28ch] font-serif text-[28px] italic leading-tight text-ink/80">{ISSUES[c.name]?.line}</p>
                  <div className="flex items-center gap-6">
                    <ArrowLink name={c.name} />
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-taupe">{c.count} pieces</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex gap-2" aria-hidden="true">
              {chapters.map((c, i) => (
                <span key={c.name} className="relative h-px flex-1 bg-hairline">
                  <span data-ch-tick className={`absolute inset-0 origin-left bg-ink ${i === 0 ? "" : "scale-x-0"}`} />
                </span>
              ))}
            </div>
          </div>
          <div className="relative col-span-7 overflow-hidden bg-stone">
            {chapters.map((c, i) => (
              <div key={c.name} data-ch-photo className={`absolute inset-0 overflow-hidden ${i === 0 ? "" : "[clip-path:inset(100%_0%_0%_0%)]"}`}>
                <Image src={c.img} alt={c.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile and reduced motion: stacked chapters. */}
      <ol className="mx-auto flex max-w-[1440px] flex-col gap-16 px-5 py-10 sm:px-8 lg:hidden lg:motion-reduce:flex lg:motion-reduce:px-10">
        {chapters.map((c) => (
          <li key={c.name} className="flex flex-col gap-5">
            <div className="relative aspect-[4/5] overflow-hidden bg-stone sm:aspect-[3/2]">
              <Image src={c.img} alt={c.alt} fill sizes="100vw" className="object-cover" />
            </div>
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-[56px] capitalize leading-none">{c.name}</h3>
              <span className="font-mono text-[11px] tracking-[0.14em] text-taupe">{ISSUES[c.name]?.no}</span>
            </div>
            <p className="font-serif text-[22px] italic leading-tight text-ink/80">{ISSUES[c.name]?.line}</p>
            <div className="flex items-center justify-between gap-4">
              <ArrowLink name={c.name} />
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-taupe">{c.count} pieces</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};
