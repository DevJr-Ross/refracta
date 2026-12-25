"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useGraphics } from "../engine/provider";
import { LaptopBody } from "./laptop-body";
import { pinnedTarget } from "./fold";
import { spring } from "./spring";
import "./laptop.css";

const never = () => () => {};

/** Laptop in CSS 3D. Without JavaScript or motion it is open; with both, the lid follows scroll. */
export function Laptop({ name, screen, children }: { /** view-transition-name shared with the card that led here. */ name?: string; screen: ReactNode; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const { paused, reducedMotion } = useGraphics();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const moving = mounted && !paused && !reducedMotion;

  useEffect(() => {
    const rail = track.current;
    const el = device.current;
    if (!rail || !el) return;
    if (!moving) {
      el.style.setProperty("--v", "1");
      return;
    }
    const target = () => {
      // CSS decides whether the screen is pinned; this only follows that decision.
      if (getComputedStyle(rail.firstElementChild!).position !== "sticky") return 1;
      const box = rail.getBoundingClientRect();
      return pinnedTarget(-box.top, box.height - innerHeight);
    };
    let value = target();
    let speed = 0;
    let frame = 0;
    let last = 0;
    const paint = () => el.style.setProperty("--v", value.toFixed(4));
    const tick = (now: number) => {
      const goal = target();
      ({ value, speed } = spring(value, speed, goal, last ? (now - last) / 1000 : 1 / 60));
      last = now;
      const done = Math.abs(goal - value) < 0.0008 && Math.abs(speed) < 0.002;
      if (done) [value, speed, last] = [goal, 0, 0];
      paint();
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => void (frame ||= requestAnimationFrame(tick));
    paint();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [moving]);

  return (
    <div ref={track} className="rf-laptop-track">
      <div className="rf-laptop-stage">
        <div className="rf-laptop-text">{children}</div>
        <div className="rf-laptop-space">
          <div ref={device} className="rf-laptop" style={{ viewTransitionName: name }}>
            <LaptopBody screen={screen} />
          </div>
        </div>
      </div>
    </div>
  );
}
