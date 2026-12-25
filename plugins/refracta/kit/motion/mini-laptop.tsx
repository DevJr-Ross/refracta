"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { useGraphics } from "../engine/provider";
import { LaptopBody } from "./laptop-body";
import "./laptop.css";
import "./mini-laptop.css";

/** For cards: open one at a time through `open`. It turns towards the mouse in every direction. */
export function MiniLaptop({ open, screen }: { open: boolean; screen: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { paused, reducedMotion } = useGraphics();

  function tilt(event: PointerEvent<HTMLDivElement>) {
    const { style } = root.current!;
    if (event.type === "pointerleave" || document.documentElement.hasAttribute("data-dragging")) {
      style.removeProperty("--tx");
      style.removeProperty("--ty");
      return;
    }
    if (paused || reducedMotion || event.pointerType !== "mouse") return;
    const r = root.current!.getBoundingClientRect();
    const inside = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1)).toFixed(3);
    style.setProperty("--tx", inside((event.clientX - r.left) / r.width));
    style.setProperty("--ty", inside(1 - (event.clientY - r.top) / r.height));
  }

  return (
    <div ref={root} className="rf-laptop-shot" onPointerMove={tilt} onPointerLeave={tilt}>
      <div className="rf-laptop-mini" data-open={open ? "" : undefined}><LaptopBody screen={screen} /></div>
    </div>
  );
}
