/**
 * One easing family and one duration scale for the whole site (same system as VELOCITY).
 * Everything that moves pulls from here, so the feel is tuned in one place.
 */
export const EASE = {
  /** Arriving: fast start, long soft landing. */
  enter: "expo.out",
  /** Travelling between two states: panels, page transitions, gallery swaps. */
  move: "power4.inOut",
  /** Leaving: quick, never dramatic. */
  exit: "power3.in",
} as const;

export const DUR = {
  xs: 0.25,
  sm: 0.5,
  md: 0.8,
  lg: 1.2,
} as const;

export const STAGGER = {
  lines: 0.08,
  words: 0.04,
  items: 0.07,
} as const;
