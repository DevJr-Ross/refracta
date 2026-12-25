"use client";

import { useEffect } from "react";
import { useGraphics } from "../engine/provider";
import type { TrailOptions } from "./trail";
import "./ascii-trail.css";

/** Mount once. Fetched at the first mouse movement, and only with motion allowed. */
export function AsciiTrail({ color, avoid }: TrailOptions) {
  const { paused, reducedMotion } = useGraphics();
  const still = paused || reducedMotion;
  const key = color?.join();
  useEffect(() => {
    if (still || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const start = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      removeEventListener("pointermove", start);
      void import("./trail").then(({ createTrail }) => {
        if (!gone) stop = createTrail(event, { color: key?.split(",").map(Number) as [number, number, number] | undefined, avoid });
      }).catch(() => {});
    };
    addEventListener("pointermove", start, { passive: true });
    return () => {
      gone = true;
      removeEventListener("pointermove", start);
      stop?.();
    };
  }, [still, key, avoid]);
  return null;
}
