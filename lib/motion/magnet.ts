import { gsap } from "./gsap";
import { hasFinePointer, prefersReducedMotion } from "./reducedMotion";

/**
 * Magnetic hover (from VELOCITY): inside its radius the element leans towards the pointer and
 * springs back on leave. quickTo reuses one tween per axis, so pointermove costs almost nothing.
 * Fine pointers only, off for reduced motion. Returns a cleanup function.
 */
export const magnet = (el: HTMLElement, { strength = 0.25, radius = 1.3 } = {}) => {
  if (!hasFinePointer() || prefersReducedMotion()) return () => {};
  const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
  let active = false;

  const release = () => {
    active = false;
    gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.4)", overwrite: true });
  };

  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < (Math.max(r.width, r.height) / 2) * radius) {
      active = true;
      xTo(dx * strength);
      yTo(dy * strength);
    } else if (active) release();
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    gsap.killTweensOf(el);
    gsap.set(el, { clearProps: "transform" });
  };
};
