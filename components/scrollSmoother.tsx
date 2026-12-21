"use client";

import { useRef } from "react";
import { ScrollSmoother, useGSAP } from "@/lib/motion/gsap";

export default function ScrollSmootherProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const wrapper = useRef(null);

  useGSAP(() => {
    // Tells the <head> failsafe (lib/motion/intro.ts) that the animation code is running.
    document.documentElement.dataset.motionReady = "";
    const smoother = ScrollSmoother.create({
      wrapper: wrapper.current,
      content: "#smooth-content",
      smooth: 1.5,
      effects: true,
      smoothTouch: 0.1,
      normalizeScroll:true
    });

    return () => smoother.kill();
  });

  return (
    <div ref={wrapper} id="smooth-wrapper">
      <div id="smooth-content">{children}</div>
    </div>
  );
}
