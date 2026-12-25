"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./rising-panel.css";

/** Upright before its title reaches the middle of the screen. */
export const riseAt = (top: number, viewport: number) => Math.min(1, Math.max(0, (viewport - top) / (viewport * 0.72)));

/** Entrance to a dark area. The angle follows scroll; CSS applies it only on wide screens with motion. */
export function RisingPanel({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      el.style.setProperty("--rise", riseAt(el.getBoundingClientRect().top, innerHeight).toFixed(4));
    };
    const wake = () => {
      frame ||= requestAnimationFrame(paint);
    };
    paint();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  return (
    <div ref={root} className="rf-rise">
      <div className="rf-rise-panel rf-dark">{children}</div>
    </div>
  );
}
