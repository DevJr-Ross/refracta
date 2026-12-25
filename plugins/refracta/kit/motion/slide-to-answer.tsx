"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { useGraphics } from "../engine/provider";
import { spring } from "./spring";
import "./phone.css";
import "./slide-to-answer.css";

interface Props {
  readonly cover: ReactNode;
  readonly left: ReactNode;
  readonly right: ReactNode;
  readonly name: string;
  readonly text?: { readonly calling: string; readonly slide: string; readonly hang: string };
}
const never = () => () => {};
const KNOB = 56;

/** The folding phone, now ringing. Visual only: no sound, no vibration. Keep the same links outside it too. */
export function SlideToAnswer({ cover, left, right, name, text = { calling: "Incoming call", slide: "Slide to talk", hang: "Hang up" } }: Props) {
  const device = useRef<HTMLDivElement>(null);
  const inside = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const fold = useRef({ value: 1, speed: 0, goal: 0, wake: () => {} });
  const slide = useRef({ value: 0, speed: 0, goal: 0, held: false, wake: () => {} });
  const drag = useRef<{ x: number; from: number; time: number; speed: number } | null>(null);
  const moved = useRef(false);
  const follow = useRef(false);
  const [answered, setAnswered] = useState(false);
  const { paused, reducedMotion } = useGraphics();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const moving = mounted && !paused && !reducedMotion;
  const open = answered || !moving;

  useEffect(() => {
    const el = device.current!;
    const f = fold.current;
    const s = slide.current;
    const paint = () => {
      el.style.setProperty("--v", f.value.toFixed(4));
      el.style.setProperty("--slide", s.value.toFixed(4));
    };
    if (!moving) {
      Object.assign(f, { value: 1, speed: 0, goal: 1 });
      paint();
      return;
    }
    Object.assign(f, { value: 0, speed: 0, goal: 0 });
    Object.assign(s, { value: 0, speed: 0, goal: 0, held: false });
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      let busy = s.held;
      for (const m of [f, s]) {
        if (m === s && s.held) continue;
        // The fold moves slower than the knob, so it can be seen.
        const slow = m === f ? 1.9 : 1;
        const next = spring(m.value, m.speed * slow, m.goal, dt / slow);
        Object.assign(m, { value: next.value, speed: next.speed / slow });
        if (Math.abs(m.value - m.goal) < 0.001 && Math.abs(m.speed) < 0.005) Object.assign(m, { value: m.goal, speed: 0 });
        else busy = true;
      }
      paint();
      frame = busy ? requestAnimationFrame(tick) : 0;
      if (!busy) last = 0;
    };
    f.wake = s.wake = () => void (frame ||= requestAnimationFrame(tick));
    paint();
    return () => {
      cancelAnimationFrame(frame);
      f.wake = s.wake = () => {};
    };
  }, [moving]);

  // Focus follows to where the action continues.
  useEffect(() => {
    if (!follow.current) return;
    follow.current = false;
    (answered ? inside.current?.querySelector<HTMLElement>("a") : knob.current)?.focus({ preventScroll: true });
  }, [answered]);

  function answer(yes: boolean) {
    follow.current = true;
    setAnswered(yes);
    fold.current.goal = slide.current.goal = yes ? 1 : 0;
    fold.current.wake();
  }
  const room = () => knob.current!.parentElement!.clientWidth - KNOB - 8;
  function down(event: PointerEvent<HTMLElement>) {
    moved.current = false;
    if (event.button !== 0) return;
    drag.current = { x: event.clientX, from: slide.current.value, time: event.timeStamp, speed: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    const [d, s] = [drag.current, slide.current];
    if (!d) return;
    const dx = event.clientX - d.x;
    if (Math.abs(dx) > 5) s.held = moved.current = true;
    if (!s.held) return;
    const value = Math.min(1, Math.max(0, d.from + dx / room()));
    const dt = Math.max(1, event.timeStamp - d.time) / 1000;
    Object.assign(d, { speed: d.speed * 0.5 + ((value - s.value) / dt) * 0.5, time: event.timeStamp });
    s.value = value;
    s.wake();
  }
  function up(event: PointerEvent) {
    const [d, s] = [drag.current, slide.current];
    drag.current = null;
    if (!d || !s.held) return;
    s.held = false;
    s.speed = event.timeStamp - d.time > 80 ? 0 : d.speed;
    // Counts where the gesture was heading.
    if (event.type === "pointerup" && s.value + s.speed * 0.15 > 0.7) answer(true);
    else {
      s.goal = 0;
      s.wake();
    }
  }

  return (
    <div className="rf-call">
      <div className="rf-phone-space">
        <div ref={device} className="rf-phone" data-moving={moving ? "" : undefined} data-open={open ? "" : undefined}>
          <div ref={inside} inert={!open} className="rf-phone-half rf-phone-base"><div className="rf-call-face">{right}</div></div>
          <div className="rf-phone-half rf-phone-lid">
            <div inert={!open} className="rf-phone-face rf-phone-story">{left}</div>
            <div className="rf-phone-face rf-phone-cover" inert={open}>
              {cover}
              <div className="rf-phone-lock rf-call-lock">
                <p className="rf-label">{text.calling}</p>
                <p className="rf-call-name">{name}</p>
                <div className="rf-call-slide">
                  <span aria-hidden="true">{text.slide}</span>
                  <button ref={knob} type="button" aria-label={text.slide} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={() => !moved.current && answer(true)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z" /></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {moving && <button type="button" onClick={() => answer(false)} className="rf-link rf-call-hang" style={answered ? undefined : { visibility: "hidden" }}>{text.hang}</button>}
    </div>
  );
}
