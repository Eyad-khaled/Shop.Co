/**
 * The home page's opening shutter: two ink panels over the whole window, a drawn line and the shop's
 * line. Rendered on every page but shown only while <html data-intro="play">, which the <head>
 * script sets before the first paint when a visitor lands on the home page (lib/motion/intro.ts).
 * HomeHero animates it open. It sits outside the smooth-scroll wrapper so `fixed` means the window.
 */
export const IntroShutter = () => (
  <div data-shutter aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] hidden">
    <div data-shutter-top className="absolute inset-x-0 top-0 h-[50.5%] bg-ink" />
    <div data-shutter-bottom className="absolute inset-x-0 bottom-0 h-[50.5%] bg-ink" />
    <div data-shutter-line className="absolute inset-x-[6%] top-1/2 h-px bg-linen/60" />
    <div
      data-shutter-copy
      className="absolute inset-x-0 top-1/2 -translate-y-[calc(100%+14px)] px-5 text-center font-mono text-[11px] uppercase tracking-[0.3em] text-linen sm:text-[12px]"
    >
      Shop.co — Fewer, finer things
    </div>
  </div>
);
