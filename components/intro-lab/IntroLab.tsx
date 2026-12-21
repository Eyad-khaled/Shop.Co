"use client";

/**
 * TEMPORARY — a side-by-side lab for choosing the home intro. Delete this folder and
 * app/intro-lab once an option is picked and built into HomeHero.
 */

import Image from "next/image";
import { type ReactNode, useRef, useState } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/motion/gsap";

const HERO = "/landing/bg-image.png";
const LOOKBOOK = [
  { src: "/categories/shirts.jpg", label: "Clothes" },
  { src: "/categories/shoes.jpg", label: "Shoes" },
  { src: "/categories/accessories.jpg", label: "Accessories" },
  { src: "/categories/electronics.jpg", label: "Tech" },
  { src: "/categories/furniture.jpg", label: "Home" },
  { src: "/categories/shirt.jpg", label: "Shirts" },
  { src: HERO, label: "Vol. 01" },
];

/** The settled hero every option lands on, so only the entrance differs. */
const HeroPhoto = () => <Image src={HERO} alt="" fill priority sizes="100vw" className="object-cover object-[68%_22%] mix-blend-multiply" />;

/** The settled hero every option lands on. `photo` lets an option swap in its own photo layer under the title. */
const FinalHero = ({ photo }: { photo?: ReactNode }) => (
  <div className="absolute inset-0 bg-stone">
    {photo ?? (
      <div data-final-photo className="absolute inset-0">
        <HeroPhoto />
      </div>
    )}
    <div className="absolute left-6 top-6 font-mono text-[11px] uppercase tracking-[0.14em] text-taupe lg:left-10" data-final-fade>
      Vol. 01 — This season
    </div>
    <div className="absolute right-6 top-6 font-mono text-[11px] uppercase tracking-[0.14em] text-taupe lg:right-10" data-final-fade>
      127 pieces / 4 chapters
    </div>
    <h2 data-final-title className="absolute bottom-[12%] left-6 font-serif text-[15vw] leading-[0.84] tracking-[-0.03em] text-ink lg:left-10 lg:text-[10vw]">
      <span className="block">Fewer,</span>
      <span className="block italic text-oxblood">finer.</span>
    </h2>
    <div className="absolute bottom-8 right-6 flex flex-col items-end gap-3 lg:right-10" data-final-fade>
      <span className="grid min-h-[48px] place-items-center bg-ink px-7 text-[14px] font-medium text-linen">Shop the collection</span>
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-taupe">Scroll ↓</span>
    </div>
  </div>
);

/** Shared ending: title lines rise from masks, the small type fades in. */
const settle = (tl: gsap.core.Timeline, at: number | string) => {
  const split = SplitText.create("[data-final-title]", { type: "lines", mask: "lines" });
  tl.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.1, ease: "expo.out" }, at).from(
    "[data-final-fade]",
    { autoAlpha: 0, y: 10, duration: 0.8, stagger: 0.06, ease: "expo.out" },
    "<0.35",
  );
  return split;
};

/* A — Counter & curtain ------------------------------------------------------------------- */
const CounterCurtain = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const num = root.current!.querySelector<HTMLElement>("[data-count]")!;
      const n = { v: 0 };
      const tl = gsap.timeline({ delay: 0.3 });
      tl.to(n, { v: 100, duration: 1.8, ease: "power2.inOut", onUpdate: () => (num.textContent = String(Math.round(n.v)).padStart(3, "0")) })
        .from("[data-bar]", { scaleX: 0, duration: 1.8, ease: "power2.inOut" }, 0)
        .to("[data-curtain-copy]", { yPercent: -110, duration: 0.6, ease: "power3.in" }, ">-0.1")
        .to("[data-curtain]", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "power4.inOut" }, ">-0.15")
        .from("[data-final-photo]", { scale: 1.3, yPercent: 8, duration: 1.8, ease: "expo.out" }, "<0.1");
      const split = settle(tl, "<0.45");
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero />
      <div data-curtain className="absolute inset-0 z-10 bg-ink text-linen [clip-path:inset(0%_0%_0%_0%)]">
        <div className="absolute left-6 top-6 overflow-hidden font-mono text-[11px] uppercase tracking-[0.14em] text-linen/60 lg:left-10">
          <div data-curtain-copy>Shop.co — Fewer, finer things</div>
        </div>
        <div className="absolute bottom-10 left-6 overflow-hidden lg:left-10">
          <div data-curtain-copy data-count className="font-serif text-[26vw] leading-[0.8] tabular-nums lg:text-[16vw]">
            000
          </div>
        </div>
        <div data-bar className="absolute inset-x-0 bottom-0 h-px origin-left bg-linen/70" />
      </div>
    </div>
  );
};

/* B — Lookbook flip ----------------------------------------------------------------------- */
const LookbookFlip = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const frames = gsap.utils.toArray<HTMLElement>("[data-flip]");
      const label = root.current!.querySelector<HTMLElement>("[data-flip-label]")!;
      const index = root.current!.querySelector<HTMLElement>("[data-flip-index]")!;
      const window = "inset(27% 41% 27% 41%)";
      gsap.set("[data-flip-stage]", { clipPath: "inset(50% 50% 50% 50%)" });
      gsap.set(frames, { autoAlpha: 0 });
      const tl = gsap.timeline({ delay: 0.3 });
      tl.to("[data-flip-stage]", { clipPath: window, duration: 0.9, ease: "power4.inOut" }).from("[data-flip-meta]", { autoAlpha: 0, y: 8, duration: 0.5, ease: "expo.out" }, "<0.4");
      // The flip: quick at first, slowing down as it lands on the cover.
      let t = tl.duration() - 0.5;
      frames.forEach((frame, i) => {
        const hold = gsap.utils.interpolate(0.13, 0.32, i / (frames.length - 1));
        tl.set(frames, { autoAlpha: 0 }, t)
          .set(frame, { autoAlpha: 1 }, t)
          .call(() => {
            label.textContent = LOOKBOOK[i].label;
            index.textContent = `${String(i + 1).padStart(2, "0")} / ${String(frames.length).padStart(2, "0")}`;
          }, undefined, t);
        t += hold;
      });
      tl.to("[data-flip-meta]", { autoAlpha: 0, duration: 0.3 }, t)
        .to("[data-flip-stage]", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" }, t)
        .from("[data-flip-stage] [data-flip]:last-child img", { scale: 1.25, duration: 1.8, ease: "expo.out" }, t);
      const split = settle(tl, t + 0.75);
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <>
            <div className="absolute inset-0 bg-linen" />
            <div data-flip-stage className="absolute inset-0 bg-stone">
              {LOOKBOOK.map((f) => (
                <div key={f.src} data-flip className="absolute inset-0">
                  <Image src={f.src} alt="" fill sizes="100vw" className={`object-cover ${f.src === HERO ? "object-[68%_22%] mix-blend-multiply" : ""}`} />
                </div>
              ))}
            </div>
            <div data-flip-meta className="absolute inset-x-0 bottom-[18%] flex justify-center gap-6 font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
              <span data-flip-index>01 / 07</span>
              <span data-flip-label className="min-w-[10ch]">Clothes</span>
            </div>
          </>
        }
      />
    </div>
  );
};

/* C — Into the full stop ------------------------------------------------------------------ */
const FullStop = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const word = root.current!.querySelector<HTMLElement>("[data-stop-word]")!;
      const dot = root.current!.querySelector<HTMLElement>("[data-stop-dot]")!;
      const split = SplitText.create("[data-stop-text]", { type: "chars", mask: "chars" });
      // Measured when the dive starts, so layout and fonts have settled.
      const dive = () => {
        const w = word.getBoundingClientRect();
        const d = dot.getBoundingClientRect();
        const stage = root.current!.getBoundingClientRect();
        const cx = d.left + d.width / 2;
        const cy = d.top + d.height / 2;
        const far = Math.max(
          Math.hypot(cx - stage.left, cy - stage.top),
          Math.hypot(cx - stage.right, cy - stage.top),
          Math.hypot(cx - stage.left, cy - stage.bottom),
          Math.hypot(cx - stage.right, cy - stage.bottom),
        );
        return {
          origin: `${cx - w.left}px ${cy - w.top}px`,
          scale: ((far * 2) / d.width) * 1.05,
          at: `${((cx - stage.left) / stage.width) * 100}% ${((cy - stage.top) / stage.height) * 100}%`,
        };
      };
      let target = { origin: "50% 50%", scale: 1, at: "50% 50%" };
      gsap.set("[data-final-photo]", { clipPath: "circle(0% at 50% 50%)" });
      const tl = gsap.timeline({ delay: 0.3 });
      tl.from(split.chars, { yPercent: 115, duration: 1, stagger: 0.035, ease: "expo.out" })
        .from(dot, { scale: 0, duration: 0.6, ease: "back.out(2)" }, "-=0.45")
        .from("[data-stop-eyebrow]", { autoAlpha: 0, duration: 0.6 }, "<")
        .to("[data-stop-eyebrow]", { autoAlpha: 0, duration: 0.3 }, "+=0.5")
        .call(() => {
          target = dive();
          gsap.set(word, { transformOrigin: target.origin });
        })
        .to(word, { scale: () => target.scale, duration: 1.3, ease: "power4.in" })
        .set("[data-stop-layer]", { autoAlpha: 0 })
        .fromTo(
          "[data-final-photo]",
          { clipPath: () => `circle(0% at ${target.at})` },
          { clipPath: () => `circle(150% at ${target.at})`, duration: 1.4, ease: "power3.inOut" },
          "<",
        )
        .from("[data-final-photo] img", { scale: 1.3, duration: 1.8, ease: "expo.out" }, "<");
      const titleSplit = settle(tl, "<0.6");
      return () => {
        split.revert();
        titleSplit.revert();
      };
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <>
            <div className="absolute inset-0 bg-oxblood" />
            <div data-final-photo className="absolute inset-0 bg-stone">
              <HeroPhoto />
            </div>
          </>
        }
      />
      <div data-stop-layer className="absolute inset-0 z-10 grid place-items-center bg-linen">
        <div className="flex flex-col items-center gap-6">
          <span data-stop-eyebrow className="font-mono text-[11px] uppercase tracking-[0.14em] text-taupe">Shop.co — Vol. 01</span>
          <div data-stop-word className="flex items-baseline whitespace-nowrap font-serif text-[17vw] leading-[0.9] tracking-[-0.03em] text-ink will-change-transform lg:text-[12vw]">
            <span data-stop-text>
              Fewer, <em>finer</em>
            </span>
            {/* A drawn dot rather than the "." glyph, so its centre is exact for the zoom. */}
            <span data-stop-dot className="ml-[0.03em] inline-block h-[0.12em] w-[0.12em] rounded-full bg-oxblood" />
          </div>
        </div>
      </div>
    </div>
  );
};

/* D — Column reveal ----------------------------------------------------------------------- */
const COLS = 6;
const Columns = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const tl = gsap.timeline({ delay: 0.3 });
      tl.from("[data-col]", { yPercent: 101, duration: 1.3, ease: "power4.inOut", stagger: { each: 0.07, from: "center" } })
        .from("[data-col] img", { yPercent: -30, scale: 1.15, duration: 1.8, ease: "expo.out", stagger: { each: 0.07, from: "center" } }, 0.25);
      const split = settle(tl, 1.1);
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
      <div data-cols className="absolute inset-0 bg-linen">
        {Array.from({ length: COLS }, (_, i) => (
          <div key={i} data-col className="absolute inset-y-0 overflow-hidden bg-stone" style={{ left: `${(i * 100) / COLS}%`, width: `${100 / COLS + 0.05}%` }}>
            {/* Each column shows its own slice of one full-width photograph. */}
            <div className="absolute inset-y-0" style={{ width: `${COLS * 100}%`, left: `${-i * 100}%` }}>
              <HeroPhoto />
            </div>
          </div>
        ))}
      </div>
        }
      />
    </div>
  );
};

/* E — Gallery zoom ------------------------------------------------------------------------ */
const GALLERY = ["/categories/shoes.jpg", "/categories/electronics.jpg", "/categories/shirt.jpg", "/categories/accessories.jpg", HERO, "/categories/furniture.jpg", "/categories/shirts.jpg", "/categories/electronics.jpg", "/categories/shoes.jpg"];
const GalleryZoom = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const grid = root.current!.querySelector<HTMLElement>("[data-grid]")!;
      const centre = root.current!.querySelector<HTMLElement>("[data-grid-centre]")!;
      const tl = gsap.timeline({ delay: 0.3 });
      tl.from("[data-tile]", { autoAlpha: 0, scale: 0.8, duration: 1, ease: "expo.out", stagger: { each: 0.07, grid: [3, 3], from: "center" } })
        .from("[data-tile] img", { scale: 1.4, duration: 1.4, ease: "expo.out", stagger: { each: 0.07, grid: [3, 3], from: "center" } }, 0)
        // The camera pushes into the centre tile until it is the whole screen.
        .to(grid, {
          scale: () => {
            const g = grid.getBoundingClientRect();
            const c = centre.getBoundingClientRect();
            return Math.max(g.width / c.width, g.height / c.height) * 1.002;
          },
          duration: 1.4,
          ease: "power4.inOut",
        }, "+=0.35");
      const split = settle(tl, "-=0.5");
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <div className="absolute inset-0 bg-linen">
            <div data-grid className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-[1.2vw] p-[1.2vw]">
              {GALLERY.map((src, i) => (
                <div key={i} data-tile {...(i === 4 && { "data-grid-centre": true })} className="relative overflow-hidden bg-stone">
                  <Image src={src} alt="" fill sizes="34vw" className={`object-cover ${src === HERO ? "object-[68%_22%] mix-blend-multiply" : ""}`} />
                </div>
              ))}
            </div>
          </div>
        }
      />
    </div>
  );
};

/* F — Shutter ----------------------------------------------------------------------------- */
const Shutter = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const tl = gsap.timeline({ delay: 0.3 });
      tl.fromTo("[data-shutter-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut" })
        .fromTo("[data-shutter-copy]", { autoAlpha: 0, letterSpacing: "0.6em" }, { autoAlpha: 1, letterSpacing: "0.3em", duration: 1.1, ease: "expo.out" }, "-=0.5")
        .to("[data-shutter-copy], [data-shutter-line]", { autoAlpha: 0, duration: 0.3 }, "+=0.35")
        .to("[data-shutter-top]", { yPercent: -100, duration: 1.3, ease: "power4.inOut" }, "<0.1")
        .to("[data-shutter-bottom]", { yPercent: 100, duration: 1.3, ease: "power4.inOut" }, "<")
        .from("[data-shutter-photo]", { scale: 1.25, duration: 2, ease: "expo.out" }, "<0.3");
      const split = settle(tl, "<0.5");
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <>
            <div data-shutter-photo className="absolute inset-0 bg-stone">
              <HeroPhoto />
            </div>
            <div data-shutter-top className="absolute inset-x-0 top-0 h-1/2 bg-ink" />
            <div data-shutter-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-ink" />
            <div data-shutter-line className="absolute inset-x-[6%] top-1/2 h-px bg-linen/60" />
            <div data-shutter-copy className="absolute inset-x-0 top-1/2 -translate-y-[calc(100%+14px)] text-center font-mono text-[12px] uppercase tracking-[0.3em] text-linen">
              Shop.co — Fewer, finer things
            </div>
          </>
        }
      />
    </div>
  );
};

/* G — Focus pull -------------------------------------------------------------------------- */
const FocusPull = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const tl = gsap.timeline({ delay: 0.2 });
      tl.from("[data-focus-veil]", { autoAlpha: 1, duration: 0.01 })
        .to("[data-focus-veil]", { autoAlpha: 0, duration: 1.2, ease: "power2.out" })
        .fromTo("[data-focus-photo]", { filter: "blur(28px)", scale: 1.22 }, { filter: "blur(0px)", scale: 1, duration: 2.6, ease: "power3.out" }, 0)
        .fromTo("[data-focus-word]", { letterSpacing: "0.9em", autoAlpha: 0 }, { letterSpacing: "0.16em", autoAlpha: 1, duration: 1.8, ease: "expo.out" }, 0.1)
        .to("[data-focus-word]", { autoAlpha: 0, duration: 0.5 }, 1.9);
      const split = settle(tl, 1.9);
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <>
            <div data-focus-photo className="absolute inset-0 bg-stone will-change-[filter,transform]">
              <HeroPhoto />
            </div>
            <div data-focus-veil className="absolute inset-0 bg-linen" />
            <div data-focus-word className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center font-serif text-[6vw] italic text-ink">
              Shop.co
            </div>
          </>
        }
      />
    </div>
  );
};

/* H — Ticker brake ------------------------------------------------------------------------ */
const TICKER = "Fewer, finer things — Clothes — Accessories — Tech — Home — ";
const TickerBrake = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.set("[data-ticker-photo]", { clipPath: "inset(100% 0% 0% 0%)" });
      const tl = gsap.timeline({ delay: 0.2 });
      // Starts fast and brakes to a stop, like a departures board settling.
      tl.fromTo("[data-ticker-track]", { xPercent: 0 }, { xPercent: -50, duration: 2.4, ease: "expo.out" })
        .from("[data-ticker-mask]", { autoAlpha: 0, duration: 0.4 }, 0)
        .to("[data-ticker-track]", { yPercent: -110, duration: 0.8, ease: "power3.in" }, "-=0.4")
        .to("[data-ticker-photo]", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" }, "-=0.35")
        .from("[data-ticker-photo] img", { scale: 1.25, yPercent: 6, duration: 1.8, ease: "expo.out" }, "<");
      const split = settle(tl, "<0.55");
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <>
            <div className="absolute inset-0 bg-linen" />
            <div data-ticker-mask className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden">
              <div data-ticker-track className="flex w-max whitespace-nowrap font-serif text-[14vw] leading-[1] text-ink">
                <span>{TICKER.repeat(3)}</span>
                <span>{TICKER.repeat(3)}</span>
              </div>
            </div>
            <div data-ticker-photo className="absolute inset-0 bg-stone">
              <HeroPhoto />
            </div>
          </>
        }
      />
    </div>
  );
};

/* I — Still life -------------------------------------------------------------------------- */
const CUTOUTS = [
  { src: "https://cdn.dummyjson.com/product-images/mens-watches/rolex-cellini-date-black-dial/thumbnail.webp", x: 30, y: 36, w: 15, r: -8 },
  { src: "https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/thumbnail.webp", x: 54, y: 26, w: 16, r: 6 },
  { src: "https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/thumbnail.webp", x: 70, y: 52, w: 18, r: -4 },
  { src: "https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/thumbnail.webp", x: 44, y: 64, w: 19, r: 10 },
  { src: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp", x: 18, y: 62, w: 17, r: -3 },
  { src: "https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/thumbnail.webp", x: 84, y: 28, w: 10, r: 14 },
];
const StillLife = () => {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const items = gsap.utils.toArray<HTMLElement>("[data-cutout]");
      gsap.set("[data-still-photo]", { clipPath: "inset(50% 50% 50% 50%)" });
      const tl = gsap.timeline({ delay: 0.3 });
      // Objects are set down one by one, like a styled table...
      tl.from(items, { y: () => -window.innerHeight, rotation: () => gsap.utils.random(-40, 40), duration: 1.1, ease: "expo.out", stagger: 0.12 })
        .from("[data-still-caption]", { autoAlpha: 0, y: 8, duration: 0.6, ease: "expo.out" }, "-=0.5")
        // ...then swept out to the edges as the photograph opens from the middle.
        .to(items, {
          x: (i) => (CUTOUTS[i].x - 50) * 18,
          y: (i) => (CUTOUTS[i].y - 50) * 14,
          rotation: (i) => CUTOUTS[i].r * 4,
          autoAlpha: 0,
          duration: 1.1,
          ease: "power3.in",
        }, "+=0.5")
        .to("[data-still-caption]", { autoAlpha: 0, duration: 0.3 }, "<")
        .to("[data-still-photo]", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" }, "-=0.55")
        .from("[data-still-photo] img", { scale: 1.3, duration: 1.8, ease: "expo.out" }, "<");
      const split = settle(tl, "<0.55");
      return () => split.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <FinalHero
        photo={
          <>
            <div className="absolute inset-0 bg-linen" />
            {CUTOUTS.map((c) => (
              <div
                key={c.src}
                data-cutout
                className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${c.w}vw`, rotate: `${c.r}deg` }}
              >
                <Image src={c.src} alt="" fill sizes="20vw" className="object-contain mix-blend-multiply" />
              </div>
            ))}
            <div data-still-caption className="absolute inset-x-0 bottom-[8%] text-center font-mono text-[11px] uppercase tracking-[0.14em] text-taupe">
              Everything here was chosen slowly
            </div>
            <div data-still-photo className="absolute inset-0 bg-stone">
              <HeroPhoto />
            </div>
          </>
        }
      />
    </div>
  );
};

const OPTIONS = [
  { id: "B", name: "Lookbook flip", time: "≈ 3.4s", note: "A small window flicks through the shop's chapters like a lookbook, slows down, lands on the cover and opens to full screen.", recommended: true, C: LookbookFlip },
  { id: "A", name: "Counter & curtain", time: "≈ 3.6s", note: "A quiet ink loading screen counts to 100, then lifts like a curtain over the photograph.", C: CounterCurtain },
  { id: "C", name: "Into the full stop", time: "≈ 3.8s", note: "The line types itself in, then the camera dives into the oxblood full stop; the photograph opens out of it.", C: FullStop },
  { id: "D", name: "Column reveal", time: "≈ 2.6s", note: "The photograph rises in six slices from the centre outwards. The shortest and calmest.", C: Columns },
  { id: "E", name: "Gallery zoom", time: "≈ 3.4s", note: "A wall of nine photographs assembles from the centre, then the camera pushes into the middle one until it fills the screen.", C: GalleryZoom },
  { id: "F", name: "Shutter", time: "≈ 3.4s", note: "A thin line draws across an ink screen with the shop's line on it, then the screen parts top and bottom like a camera shutter.", C: Shutter },
  { id: "G", name: "Focus pull", time: "≈ 3s", note: "The photograph comes out of a soft blur into sharp focus while the name tightens into place, like a lens finding its subject.", C: FocusPull },
  { id: "H", name: "Ticker brake", time: "≈ 3.6s", note: "A huge line of type races across the screen and brakes to a stop, then lifts away as the photograph rises from below.", C: TickerBrake },
  { id: "I", name: "Still life", time: "≈ 4s", note: "Real products from the shop are set down one by one like a styled table, then swept to the edges as the photograph opens.", C: StillLife },
] as const;

export const IntroLab = () => {
  const [active, setActive] = useState<(typeof OPTIONS)[number]["id"]>("B");
  const [run, setRun] = useState(0);
  const option = OPTIONS.find((o) => o.id === active)!;
  const Option = option.C;
  return (
    <div className="flex h-[calc(100svh-64px)] flex-col bg-linen">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-5 py-3 lg:px-10">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Intro options">
          {OPTIONS.map((o) => (
            <button
              key={o.id}
              type="button"
              role="tab"
              aria-selected={o.id === active}
              onClick={() => {
                setActive(o.id);
                setRun((r) => r + 1);
              }}
              className={`min-h-[40px] px-4 text-[14px] transition-colors ${o.id === active ? "bg-ink text-linen" : "hover:bg-stone"}`}
            >
              <span className="font-mono text-[11px] tracking-[0.12em] opacity-60">{o.id}</span> {o.name}
              {"recommended" in o && <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.12em] text-oxblood">★ pick</span>}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setRun((r) => r + 1)} className="min-h-[40px] border border-ink px-5 text-[14px] font-medium hover:bg-ink hover:text-linen">
          ↻ Replay
        </button>
      </div>
      <p className="px-5 py-2 text-[14px] text-ink/80 lg:px-10">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-taupe">{option.time} · </span>
        {option.note}
      </p>
      <div className="relative min-h-0 flex-1">
        <Option key={`${active}-${run}`} />
      </div>
    </div>
  );
};
