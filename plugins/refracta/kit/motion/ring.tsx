"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { spring } from "./spring";
import { useGraphics } from "../engine/provider";
import "./ring.css";

export interface Slide { readonly id: string; readonly name: string; readonly src: string; readonly width: number; readonly height: number }

interface Props {
  readonly slides: readonly Slide[];
  readonly onOpen?: (id: string) => void;
  readonly text?: { readonly open: string; readonly previous: string; readonly next: string };
}

const wrap = (value: number, count: number) => value - Math.round(value / count) * count;

/** One item in front and the others around it. Still, it is a row to scroll sideways. */
export function Ring({ slides, onOpen, text = { open: "Open", previous: "Previous", next: "Next" } }: Props) {
  const ring = useRef<HTMLUListElement>(null);
  const motor = useRef({ value: 0, speed: 0, goal: 0, held: false, wake: () => {} });
  const drag = useRef<{ x: number; y: number; from: number; time: number; speed: number } | null>(null);
  const moved = useRef(false);
  const [front, setFront] = useState(0);
  const { paused, reducedMotion } = useGraphics();
  const still = paused || reducedMotion;
  const count = slides.length;

  useEffect(() => {
    const cards = [...ring.current!.children] as HTMLElement[];
    const m = motor.current;
    if (still) {
      cards.forEach((c) => (c.style.transform = c.style.zIndex = c.style.opacity = c.style.visibility = ""));
      return;
    }
    let frame = 0;
    let last = 0;
    const paint = () => {
      cards.forEach((card, i) => {
        const k = wrap(i - m.value, count);
        const far = Math.abs(k);
        const angle = Math.max(-1.5, Math.min(1.5, k * 0.62));
        card.style.transform = `translate(-50%, -50%) translateX(${(Math.sin(angle) * 118).toFixed(2)}%) translateZ(${((Math.cos(angle) - 1) * 26).toFixed(2)}rem) rotateY(${(-angle * 38).toFixed(2)}deg)`;
        card.style.zIndex = `${100 - Math.round(far * 10)}`;
        card.style.opacity = Math.max(0, Math.min(1, 2.7 - far)).toFixed(3);
        card.style.visibility = far > 2.7 ? "hidden" : "";
      });
    };
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      if (!m.held) Object.assign(m, spring(m.value, m.speed, m.goal, dt));
      const done = !m.held && Math.abs(m.goal - m.value) < 0.001 && Math.abs(m.speed) < 0.01;
      if (done) Object.assign(m, { value: m.goal, speed: 0 });
      paint();
      frame = done ? 0 : requestAnimationFrame(tick);
      if (done) last = 0;
    };
    m.wake = () => void (frame ||= requestAnimationFrame(tick));
    paint();
    return () => {
      cancelAnimationFrame(frame);
      m.wake = () => {};
    };
  }, [still, count]);

  function show(index: number) {
    const m = motor.current;
    // By the shortest way, also when going past the last to the first.
    m.goal = Math.round(m.goal) + Math.round(wrap(index - m.goal, count));
    setFront(((m.goal % count) + count) % count);
    m.wake();
  }
  function down(event: PointerEvent) {
    moved.current = false;
    if (still || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, from: motor.current.value, time: event.timeStamp, speed: 0 };
  }
  function move(event: PointerEvent<HTMLElement>) {
    const [d, m] = [drag.current, motor.current];
    if (!d) return;
    const dx = event.clientX - d.x;
    if (!m.held) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return;
      m.held = moved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const value = d.from - dx / (event.currentTarget.offsetWidth * 0.32);
    const dt = Math.max(1, event.timeStamp - d.time) / 1000;
    d.speed = d.speed * 0.5 + ((value - m.value) / dt) * 0.5;
    d.time = event.timeStamp;
    m.value = value;
    m.wake();
  }
  function up(event: PointerEvent) {
    const [d, m] = [drag.current, motor.current];
    drag.current = null;
    if (!d || !m.held) return;
    m.held = false;
    m.speed = event.timeStamp - d.time > 80 ? 0 : Math.max(-14, Math.min(14, d.speed));
    m.goal = Math.round(m.value + m.speed * 0.12);
    setFront(((m.goal % count) + count) % count);
    m.wake();
  }

  return (
    <div>
      <ul ref={ring} className="rf-ring" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDragStart={(e) => e.preventDefault()}>
        {slides.map((v, i) => (
          <li key={v.id} data-phone={v.height > v.width ? "" : undefined}>
            <button
              type="button"
              aria-label={`${text.open} ${v.name}`}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && !still && show(i)}
              onClick={() => {
                if (moved.current) return;
                if (still || i === front) onOpen?.(v.id);
                else show(i);
              }}
            >
              <img src={v.src} alt="" width={v.width} height={v.height} loading="lazy" decoding="async" draggable={false} />
            </button>
          </li>
        ))}
      </ul>
      {!still && count > 1 && (
        <div className="rf-ring-controls">
          <button type="button" aria-label={text.previous} onClick={() => show(front - 1)} className="rf-step"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 3 5 8l5 5" /></svg></button>
          <p role="status" className="rf-ring-name">{slides[front]?.name}</p>
          <button type="button" aria-label={text.next} onClick={() => show(front + 1)} className="rf-step"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 3 5 5-5 5" /></svg></button>
        </div>
      )}
    </div>
  );
}
