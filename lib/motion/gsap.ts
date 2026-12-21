/**
 * The only place GSAP plugins are registered. Import gsap and plugins from here, never from "gsap/*",
 * so registration happens once and before first use.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText, Flip);
  // Mobile browsers resize the viewport when the address bar shows/hides; re-measuring every
  // trigger on that makes the page jump mid-scroll.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText, Flip, useGSAP };
