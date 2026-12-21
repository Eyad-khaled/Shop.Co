/**
 * Inline script for <head>. It runs before the first paint of a full page load and decides how the
 * page starts out, so that nothing on screen jumps when the animation code takes over:
 *
 * - `data-motion` on <html>: animations will run (JavaScript is on and the visitor has not asked
 *   for reduced motion). globals.css uses it to put every animated element in its starting pose,
 *   the same values the GSAP tweens start "from". Without it everything is simply shown.
 * - `data-intro="play"`: the visitor landed on the home page itself (a fresh load or refresh), so
 *   the shutter starts closed. Arriving from another page of the site never sets it.
 *
 * Failsafe: if the app never reports in (`data-motion-ready`, set by ScrollSmootherProvider), both
 * marks are removed after 10s, so a script error can never leave the page hidden or shuttered.
 */
export const DECIDE_INTRO = `try{var d=document.documentElement;if(!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.motion="";if(location.pathname==="/"){d.dataset.intro="play";history.scrollRestoration="manual"}setTimeout(function(){if(!("motionReady" in d.dataset)){delete d.dataset.motion;delete d.dataset.intro}},10000)}}catch(e){}`;
