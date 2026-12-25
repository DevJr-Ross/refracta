"use client";

import { useEffect, useSyncExternalStore } from "react";
import { graphics, initialState } from "./store";

export const useGraphics = () => useSyncExternalStore(graphics.subscribe, graphics.get, () => initialState);

/** Asks for detection when the element is less than one screen away. */
export function requestWhenNear(el: Element) {
  const observer = new IntersectionObserver(([e]) => {
    if (!e?.isIntersecting) return;
    observer.disconnect();
    graphics.request();
  }, { rootMargin: "100% 0px" });
  observer.observe(el);
  return () => observer.disconnect();
}

type Loader = () => Promise<unknown>;

/**
 * Mount once, near the root. `warm` lists heavy modules (dynamic imports) to fetch one at a time
 * while the page is idle, so they never land in the middle of a scroll. Declare it outside the component.
 */
export function GraphicsProvider({ warm }: { warm?: readonly Loader[] }) {
  useEffect(() => graphics.start(), []);

  // Cross-document view transitions respect the pause as well.
  useEffect(() => {
    const swap = (event: Event) => {
      if (!document.documentElement.hasAttribute("data-still")) return;
      const { viewTransition: transition } = event as Event & { viewTransition?: { skipTransition(): void; ready: Promise<void>; finished: Promise<void> } };
      // Skipping rejects these promises, which is what we want.
      transition?.ready.catch(() => {});
      transition?.finished.catch(() => {});
      transition?.skipTransition();
    };
    addEventListener("pageswap", swap);
    return () => removeEventListener("pageswap", swap);
  }, []);

  const { level } = useGraphics();
  useEffect(() => {
    if (level !== "a" || !warm?.length || !("requestIdleCallback" in window)) return;
    const steps: Loader[] = [() => import("./device").then((m) => m.sharedGpu()), ...warm];
    let idle = 0;
    const next = () => void (idle = requestIdleCallback(() => void steps.shift()?.().catch(() => {}).then(() => { if (steps.length) next(); })));
    const wait = setTimeout(next, 2500);
    return () => {
      steps.length = 0;
      clearTimeout(wait);
      cancelIdleCallback(idle);
    };
  }, [level, warm]);

  return null;
}
