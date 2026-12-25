"use client";

import { useEffect } from "react";
import { useGraphics } from "../engine/provider";
import "./scroll-text.css";

/** Reveals, line by line, everything marked with data-reveal. If GSAP never arrives the text is already visible. */
export function ScrollText() {
  const { paused, reducedMotion } = useGraphics();

  useEffect(() => {
    if (paused || reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let revert = () => {};
    let cancelled = false;

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"), document.fonts.ready]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const seen = new WeakSet<Element>();
      const context = gsap.context(() => {
        for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
          // What is already on screen is never hidden again.
          if (el.getBoundingClientRect().top < innerHeight) continue;
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "rf-reveal-line",
            aria: "none",
            autoSplit: true,
            onSplit: (self) => {
              // A new split, after a width change, does not replay what was read.
              if (seen.has(el)) return;
              const show = gsap.from(self.lines, { yPercent: 125, duration: 0.9, ease: "power3.out", stagger: 0.08, paused: true });
              const play = () => {
                seen.add(el);
                show.play();
              };
              // A direct link may have passed this point before GSAP arrived.
              if (el.getBoundingClientRect().top < innerHeight * 0.88) play();
              else ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: play });
              return show;
            },
          });
        }
      });
      revert = () => context.revert();
      addEventListener("beforeprint", revert);
    };

    // None of this can be seen before the first gesture, so it costs nothing at load.
    const gestures = ["scroll", "pointermove", "touchstart", "keydown"] as const;
    const forget = () => gestures.forEach((g) => removeEventListener(g, run));
    function run() {
      forget();
      void start().catch(() => {});
    }
    if (scrollY > 0) run();
    else gestures.forEach((g) => addEventListener(g, run, { passive: true }));
    return () => {
      cancelled = true;
      forget();
      removeEventListener("beforeprint", revert);
      revert();
    };
  }, [paused, reducedMotion]);

  return null;
}
