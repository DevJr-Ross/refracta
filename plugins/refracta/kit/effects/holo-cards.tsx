"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useGraphics } from "../engine/provider";
import { Stage } from "../engine/stage";
import type { LoadRenderer } from "../engine/renderer";
import { advance, aim, flat, PERSPECTIVE, type Pose } from "../motion/tilt";
import "./holo-cards.css";

/** Cards that tilt to the mouse over a holographic film. The text stays HTML on top; only light and tilt live here. Up to 12. */
export function HoloCards({ children }: { children: ReactNode }) {
  const items = Children.toArray(children);
  const count = items.length;
  const list = useRef<HTMLUListElement>(null);
  const [poses] = useState<Pose[]>(() => Array.from({ length: count }, flat));
  const { paused, reducedMotion } = useGraphics();
  const still = paused || reducedMotion;
  const [load] = useState<LoadRenderer>(() => async () => ({ create: (await import("./foil-gpu")).createFor(() => [...(list.current?.children ?? [])] as HTMLElement[], poses) }));

  useEffect(() => {
    const cards = [...list.current!.children] as HTMLElement[];
    const reset = () => cards.forEach((card, i) => {
      Object.assign(poses[i]!, flat());
      card.style.transform = card.style.willChange = "";
      card.style.removeProperty("--light");
    });
    if (still) {
      reset();
      return;
    }
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      let moving = false;
      cards.forEach((card, i) => {
        const pose = poses[i]!;
        if (!advance(pose, dt)) moving = true;
        const rest = !pose.rx && !pose.ry;
        card.style.transform = rest ? "" : `perspective(${PERSPECTIVE}px) rotateX(${pose.rx.toFixed(3)}deg) rotateY(${pose.ry.toFixed(3)}deg)`;
        card.style.willChange = rest ? "" : "transform";
        // At the other levels the same light moves a CSS gradient.
        const place = (card.parentElement!.getBoundingClientRect().top + card.offsetTop) / innerHeight;
        card.style.setProperty("--light", (0.5 + pose.ry * 0.05 - pose.rx * 0.03 + (place - 0.5) * 0.6).toFixed(3));
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    const wake = () => void (frame ||= requestAnimationFrame(tick));
    const move = (event: PointerEvent) => {
      const i = cards.indexOf(event.currentTarget as HTMLElement);
      if (event.pointerType !== "mouse") return;
      // The box is measured at rest: tilted, it lagged behind the mouse.
      const card = cards[i]!;
      const area = list.current!.getBoundingClientRect();
      aim(poses[i]!, (event.clientX - area.left - card.offsetLeft) / card.offsetWidth, (event.clientY - area.top - card.offsetTop) / card.offsetHeight);
      wake();
    };
    const leave = (event: PointerEvent) => {
      Object.assign(poses[cards.indexOf(event.currentTarget as HTMLElement)]!, { goalX: 0, goalY: 0 });
      wake();
    };
    cards.forEach((card) => {
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
    });
    let near = false;
    const seen = new IntersectionObserver(([e]) => {
      near = Boolean(e?.isIntersecting);
      if (near) wake();
    });
    seen.observe(list.current!);
    const scroll = () => near && wake();
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      removeEventListener("scroll", scroll);
      cards.forEach((card) => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      });
      reset();
    };
  }, [poses, still]);

  return (
    <div className="rf-holo">
      <div aria-hidden="true" className="rf-holo-foil"><Stage a={load} poster={null} /></div>
      <ul ref={list} className="rf-holo-grid">{items.map((item, i) => <li key={i} className="rf-holo-card">{item}</li>)}</ul>
    </div>
  );
}
