"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { TransitionLink } from "@/lib/motion/PageTransition";
import { DUR, EASE } from "@/lib/motion/tokens";

type Props = { pieces: number };

/**
 * True once this page load's intro has finished. Module state lasts until the next full load, so
 * returning to the home page from elsewhere on the site never replays the shutter, while React's
 * development double-run of effects (which tears the first timeline down) can still start it again.
 */
let introDone = false;

/*
 * Starting poses. Each matches a rule in globals.css (under html[data-motion]), so the
 * server-rendered page already shows the first frame and nothing snaps when GSAP takes over.
 */
const FROM = {
  wordRise: { yPercent: 110, y: 0 },
  photo: { clipPath: "inset(0% 50% 0% 50%)", autoAlpha: 0 },
  fade: { autoAlpha: 0, y: 10 },
  line: { scaleX: 0 },
  copy: { autoAlpha: 0, letterSpacing: "0.6em" },
};

/**
 * Where each word must sit for the pair to read as one line in the middle of the window
 * ("Fewer, finer."), or as two centred lines when the screen is too narrow. Returned as offsets
 * from the words' resting places, so tweening x/y back to 0 sends each word out to its side.
 */
const centredOffsets = (stage: HTMLElement, left: HTMLElement, right: HTMLElement) => {
  const s = stage.getBoundingClientRect();
  const l = left.getBoundingClientRect();
  const r = right.getBoundingClientRect();
  const cx = s.left + s.width / 2;
  const cy = window.innerHeight / 2;
  const gap = l.height * 0.22;
  if (l.width + gap + r.width <= s.width * 0.92) {
    const start = cx - (l.width + gap + r.width) / 2;
    const top = cy - Math.max(l.height, r.height) / 2;
    return {
      left: { x: start - l.left, y: top - l.top },
      right: { x: start + l.width + gap - r.left, y: top - r.top },
    };
  }
  const lineGap = l.height * -0.12;
  const top = cy - (l.height + lineGap + r.height) / 2;
  return {
    left: { x: cx - l.width / 2 - l.left, y: top - l.top },
    right: { x: cx - r.width / 2 - r.left, y: top + l.height + lineGap - r.top },
  };
};

/**
 * Opening scene.
 * Landing on the home page: the ink shutter (IntroShutter, over the whole window) draws its line and
 * parts. "Fewer," then "finer." rise in the middle, then move out to either side while the photograph
 * opens from the centre into the space they leave; the navbar and the small type arrive with them.
 * Arriving from another page: the words rise in place and the photo opens. Scrolling pins the scene
 * briefly while the words drift outward and the first chapter's caption arrives.
 * Reduced motion: everything is simply shown, with no pin.
 */
export const HomeHero = ({ pieces }: Props) => {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      // The <head> script marked this load if the visitor landed here; see lib/motion/intro.ts.
      const play = !introDone && html.dataset.intro === "play";
      const finish = () => {
        introDone = true;
        delete html.dataset.intro;
        delete html.dataset.introNav;
      };
      if (!play) finish();

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const stage = root.current!;
        const left = stage.querySelector<HTMLElement>("[data-hero-word='left']")!;
        const right = stage.querySelector<HTMLElement>("[data-hero-word='right']")!;
        const words = gsap.utils.toArray<HTMLElement>("[data-hero-word-inner]");
        const intro = gsap.timeline({ defaults: { ease: EASE.enter }, onComplete: () => play && finish() });

        if (play) {
          // The shutter lives in the root layout, outside this component's scope.
          const shutter = document.querySelector<HTMLElement>("[data-shutter]")!;
          const part = (name: string) => shutter.querySelector(`[data-shutter-${name}]`);
          intro
            .fromTo(part("line"), FROM.line, { scaleX: 1, duration: 1.1, ease: "power3.inOut" }, 0.25)
            .fromTo(part("copy"), FROM.copy, { autoAlpha: 1, letterSpacing: "0.3em", duration: 1.1 }, "-=0.5")
            .to([part("copy"), part("line")], { autoAlpha: 0, duration: 0.3, ease: "power1.out" }, "+=0.3")
            .to(part("top"), { yPercent: -100, duration: 1.3, ease: EASE.move }, "<0.1")
            .to(part("bottom"), { yPercent: 100, duration: 1.3, ease: EASE.move }, "<")
            // Measured as the shutter opens: fonts are loaded and the layout has settled by now.
            .add(() => {
              const o = centredOffsets(stage, left, right);
              gsap.set(left, o.left);
              gsap.set(right, o.right);
            }, "<0.35")
            .fromTo(words[0], FROM.wordRise, { yPercent: 0, duration: DUR.lg }, "<0.05")
            .fromTo(words[1], FROM.wordRise, { yPercent: 0, duration: DUR.lg }, "<0.2")
            .addLabel("part", "+=0.05")
            .to([left, right], { x: 0, y: 0, duration: 1.5, ease: EASE.move }, "part")
            .fromTo("[data-hero-photo]", FROM.photo, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.5, ease: EASE.move }, "part")
            .fromTo("[data-hero-photo-inner]", { scale: 1.15 }, { scale: 1, duration: 2.2 }, "part")
            // The navbar's CSS entrance is held while the shutter is closed (globals.css) and released here.
            .add(() => {
              html.dataset.introNav = "go";
            }, "part+=0.4")
            .fromTo("[data-hero-fade]", FROM.fade, { autoAlpha: 1, y: 0, duration: DUR.md, stagger: 0.06 }, "part+=0.7");
        } else {
          // Arriving from another page: a short settle in place.
          intro
            .fromTo(words, FROM.wordRise, { yPercent: 0, duration: DUR.lg, stagger: 0.12 }, 0.1)
            .fromTo("[data-hero-photo]", FROM.photo, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.2, ease: EASE.move }, 0)
            .fromTo("[data-hero-fade]", FROM.fade, { autoAlpha: 1, y: 0, duration: DUR.md, stagger: 0.06 }, 0.45);
        }

        // Scroll: pin briefly while the words drift outward and the first chapter's caption arrives.
        // Tweens sit just after 0: ScrollTrigger renders the timeline at 0 when it is created, and a
        // tween at 0 would apply its "from" values then, revealing elements the intro still hides.
        const AFTER_START = 0.001;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: stage,
              start: "top top+=64",
              end: "+=70%",
              pin: true,
              // Content lives inside ScrollSmoother, which may not exist yet when this runs.
              pinType: "transform",
              scrub: 1,
              // Scrolling during the intro finishes it, so the two timelines never fight.
              onUpdate: (self) => {
                if (self.progress > 0.005 && intro.progress() < 1) intro.progress(1);
              },
            },
          })
          .fromTo("[data-hero-photo-inner]", { scale: 1, yPercent: 0 }, { scale: 1.08, yPercent: -3, immediateRender: false }, AFTER_START)
          .fromTo(words, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.5, immediateRender: false }, AFTER_START)
          .fromTo(words[0], { xPercent: 0 }, { xPercent: -25, duration: 0.5, immediateRender: false }, AFTER_START)
          .fromTo(words[1], { xPercent: 0 }, { xPercent: 25, duration: 0.5, immediateRender: false }, AFTER_START)
          .fromTo("[data-hero-fade]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3, immediateRender: false }, AFTER_START)
          .fromTo("[data-hero-caption]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 0.55);
      });
      // Reduced motion: make sure a shutter decided before paint never stays closed.
      mm.add("(prefers-reduced-motion: reduce)", finish);
    },
    { scope: root },
  );

  // Masked words: the outer span travels (centre ↔ side), the inner one rises out of the mask.
  const word = (side: "left" | "right", text: string, className = "") => (
    <span data-hero-word={side} className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] pr-[0.06em]">
      <span data-hero-word-inner className={`inline-block ${className}`}>
        {text}
      </span>
    </span>
  );

  return (
    <section ref={root} aria-label="Fewer, finer" className="relative h-[calc(100svh-64px)] min-h-[560px] overflow-hidden bg-stone">
      {/* The photograph, centred, opening from the middle. Its edges fade into the stone on desktop. */}
      <div data-hero-photo className="absolute inset-0">
        {/* Stone backdrop here: the blend below needs it inside the same layer to multiply against. */}
        <div data-hero-photo-inner className="absolute inset-0 bg-stone">
          <div className="absolute inset-0 mix-blend-multiply lg:left-1/2 lg:right-auto lg:aspect-[1538/1326] lg:h-full lg:-translate-x-1/2 lg:[mask-image:linear-gradient(to_right,transparent,black_16%,black_84%,transparent)]">
            <Image
              src="/landing/bg-image.png"
              alt="Two models in black denim jackets and white hoodies"
              fill
              priority
              sizes="(min-width: 1024px) 70vw, 100vw"
              className="object-cover object-[60%_18%] lg:object-bottom"
            />
          </div>
          {/* Mobile: the words sit over the photo, so a linen wash keeps them readable. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-linen via-linen/80 to-transparent lg:hidden" />
        </div>
      </div>

      <div data-hero-fade className="absolute left-5 top-5 font-mono text-[11px] uppercase tracking-[0.14em] text-taupe sm:left-8 lg:left-10">
        Vol. 01 — This season
      </div>
      <div data-hero-fade className="absolute right-5 top-5 hidden font-mono text-[11px] uppercase tracking-[0.14em] text-taupe sm:right-8 lg:right-10 lg:block">
        {pieces} pieces / 4 chapters
      </div>

      {/* Title: either side of the photo on desktop; two lines near the bottom on mobile. */}
      <h1
        data-hero-title
        className="absolute inset-x-0 bottom-[92px] flex flex-col px-5 font-serif text-[21vw] leading-[0.84] tracking-[-0.03em] text-ink sm:px-8 sm:text-[17vw] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:flex-row lg:items-baseline lg:justify-between lg:px-10 lg:text-[8.5vw]"
      >
        <span className="self-start">{word("left", "Fewer,")}</span>{" "}
        <span className="self-end lg:self-auto">{word("right", "finer.", "italic text-oxblood")}</span>
      </h1>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 px-5 pb-7 sm:px-8 lg:px-10 lg:pb-10">
        <p data-hero-fade className="max-w-[26ch] text-[13px] leading-snug text-ink/80 lg:text-[15px]">
          Clothes, objects and quiet tech, edited down.
        </p>
        <div className="flex flex-col items-end gap-3">
          <TransitionLink href="/all-products/clothes" label="Clothes" data-hero-fade className="link-underline shrink-0 text-[14px] font-medium lg:hidden">
            Shop now →
          </TransitionLink>
          <TransitionLink
            data-hero-fade
            href="/all-products/clothes"
            label="Clothes"
            className="hidden min-h-[52px] place-items-center bg-ink px-8 text-[14px] font-medium text-linen transition-colors duration-500 ease-move hover:bg-ink-soft lg:grid"
          >
            Shop the collection
          </TransitionLink>
          <span data-hero-fade className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-taupe lg:block">
            Scroll ↓
          </span>
        </div>
      </div>

      {/* Appears while the scene is pinned, leading into the first chapter. */}
      <div data-hero-caption className="invisible absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 bg-gradient-to-t from-ink/45 to-transparent px-5 pb-6 pt-28 text-linen opacity-0 sm:px-8 lg:px-10 lg:pb-10">
        <p className="max-w-[18ch] font-serif text-[36px] leading-[1] sm:text-[48px] lg:text-[64px]">Dressed for the everyday.</p>
        <span className="pb-2 font-mono text-[11px] uppercase tracking-[0.14em]">Chapter 01 — Clothes</span>
      </div>
    </section>
  );
};
