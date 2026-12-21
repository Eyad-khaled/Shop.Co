"use client";

import { type ElementType, type ReactNode, useRef } from "react";
import { gsap, SplitText, useGSAP } from "./gsap";
import { prefersReducedMotion } from "./reducedMotion";
import { DUR, EASE, STAGGER } from "./tokens";

type Props = {
  as?: ElementType;
  children: ReactNode;
  type?: "lines" | "words";
  /** Reveal on scroll into view, or straight away on mount. */
  trigger?: "scroll" | "mount";
  delay?: number;
  className?: string;
  id?: string;
};

/**
 * Text that rises out of line masks. SplitText's autoSplit re-splits when fonts load or the
 * width changes, and the tween returned from onSplit stays in sync across re-splits.
 * Reduced motion: the text is simply shown.
 */
export const SplitReveal = ({ as: Tag = "p", children, type = "lines", trigger = "scroll", delay = 0, className, id }: Props) => {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      // globals.css hides the text until it is split (the lines only exist from then on).
      if (prefersReducedMotion()) {
        gsap.set(el, { visibility: "visible" });
        return;
      }
      const split = SplitText.create(el, {
        type: type === "words" ? "lines,words" : "lines",
        mask: "lines",
        autoSplit: true,
        aria: "none",
        onSplit: (self) =>
          gsap.from(self[type], {
            yPercent: 110,
            duration: DUR.lg,
            delay,
            ease: EASE.enter,
            stagger: STAGGER[type],
            scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
          }),
      });
      gsap.set(el, { visibility: "visible" });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-split-reveal className={className} id={id}>
      {children}
    </Tag>
  );
};
