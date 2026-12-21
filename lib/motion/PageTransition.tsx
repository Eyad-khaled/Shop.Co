"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  type ComponentProps,
  createContext,
  type MouseEvent,
  type ReactNode,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { gsap, ScrollSmoother, ScrollTrigger } from "./gsap";
import { prefersReducedMotion } from "./reducedMotion";
import { DUR, EASE } from "./tokens";

type Navigate = (href: string, label?: string) => void;
const TransitionContext = createContext<Navigate | null>(null);

/**
 * Page wipe between routes (adapted from VELOCITY). A stone panel rises, then an ink panel with
 * the destination's name; the route changes under the cover, scroll resets, ScrollTrigger
 * re-measures, and the panels lift off. Back/forward and reduced motion skip the cover.
 */
export const TransitionProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const stone = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const covering = useRef(false);
  const busy = useRef(false);

  const navigate = useCallback<Navigate>(
    (href, label) => {
      const target = href.split("?")[0];
      if (busy.current) return;
      if (prefersReducedMotion() || target === window.location.pathname) {
        router.push(href);
        return;
      }
      busy.current = true;
      if (caption.current) caption.current.textContent = label ?? "";
      gsap
        .timeline({
          onComplete: () => {
            covering.current = true;
            ScrollSmoother.get()?.scrollTo(0, false);
            window.scrollTo(0, 0);
            router.push(href);
          },
        })
        .set([stone.current, ink.current], { transformOrigin: "50% 100%", visibility: "visible" })
        .fromTo(stone.current, { scaleY: 0 }, { scaleY: 1, duration: DUR.md, ease: EASE.move })
        .fromTo(ink.current, { scaleY: 0 }, { scaleY: 1, duration: DUR.md, ease: EASE.move }, 0.1)
        .fromTo(caption.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: DUR.sm, ease: EASE.enter }, 0.5);
    },
    [router],
  );

  // The new route is in the DOM: re-measure every trigger, then lift the cover.
  const onRouteChange = useCallback(() => {
    if (!covering.current) return;
    covering.current = false;
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      gsap
        .timeline({
          onComplete: () => {
            busy.current = false;
            gsap.set([stone.current, ink.current], { visibility: "hidden" });
          },
        })
        .to(caption.current, { opacity: 0, duration: DUR.xs })
        .set([stone.current, ink.current], { transformOrigin: "50% 0%" })
        .to(ink.current, { scaleY: 0, duration: DUR.md, ease: EASE.move }, 0.05)
        .to(stone.current, { scaleY: 0, duration: DUR.md, ease: EASE.move }, 0.15);
    });
  }, []);

  return (
    <TransitionContext value={navigate}>
      {children}
      {/* Reading the pathname is dynamic under cacheComponents, so it lives in its own boundary. */}
      <Suspense fallback={null}>
        <RouteChangeListener onChange={onRouteChange} />
      </Suspense>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
        <div ref={stone} className="invisible absolute inset-0 scale-y-0 bg-stone" />
        <div ref={ink} className="invisible absolute inset-0 grid scale-y-0 place-items-center bg-ink">
          <p ref={caption} className="font-mono text-xs uppercase tracking-[0.3em] text-linen opacity-0" />
        </div>
      </div>
    </TransitionContext>
  );
};

const RouteChangeListener = ({ onChange }: { onChange: () => void }) => {
  const pathname = usePathname();
  useEffect(() => {
    onChange();
  }, [pathname, onChange]);
  return null;
};

/** Falls back to a plain router push when rendered outside the provider. */
export const usePageTransition = (): Navigate => {
  const navigate = useContext(TransitionContext);
  const router = useRouter();
  return navigate ?? ((href) => router.push(href));
};

type TransitionLinkProps = ComponentProps<typeof Link> & { href: string; label?: string };

/**
 * A real Next.js <Link>: prefetch, middle-click, cmd/ctrl-click and "open in new tab" all keep
 * working. Only a plain left click plays the transition.
 */
export const TransitionLink = ({ href, label, onClick, children, ...rest }: TransitionLinkProps) => {
  const navigate = usePageTransition();
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href, label);
  };
  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
};
