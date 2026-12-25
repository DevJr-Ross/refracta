"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { Glass } from "../glass/glass";
import { useGraphics } from "../engine/provider";
import { passingTarget, pinnedTarget, release, settle, type Choice } from "./fold";
import { spring } from "./spring";
import "../ui/button.css";
import "./phone.css";

interface Props {
  /** Heading shown above the device, inside the pinned area. */
  readonly title?: ReactNode;
  /** Picture on the closed cover. */
  readonly cover: ReactNode;
  /** What sits over the cover: a clock, a name, a notification. */
  readonly lock?: ReactNode;
  /** The other half, seen once open. */
  readonly photo: ReactNode;
  /** The story, on the inside. */
  readonly children: ReactNode;
  readonly text?: { readonly open: string; readonly close: string };
}

const never = () => () => {};

/** The text is always the same HTML. Without JavaScript, or without motion, the device is open. */
export function FoldingPhone({ title, cover, lock, photo, children, text = { open: "Open", close: "Close" } }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const motor = useRef({ value: 1, speed: 0, choice: null as Choice, held: false, wake: () => {} });
  const drag = useRef<{ x: number; y: number; from: number; time: number; velocity: number } | null>(null);
  const [open, setOpen] = useState(true);
  const { paused, reducedMotion } = useGraphics();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const moving = mounted && !paused && !reducedMotion;

  useEffect(() => {
    const el = device.current;
    const rail = track.current;
    const whole = frame.current;
    if (!el || !rail || !whole) return;
    const m = motor.current;
    const paint = () => {
      el.style.setProperty("--v", m.value.toFixed(4));
      whole.style.setProperty("--open", m.value.toFixed(4));
      setOpen(m.value > 0.5);
    };
    // How much of the open device falls below the screen while pinned.
    const measure = () => {
      const over = Math.max(0, whole.offsetHeight - innerHeight);
      whole.style.setProperty("--over", `${over}px`);
      // On narrow screens it opens downwards: closed, it takes half the height and the button sits next to it.
      const stacked = !matchMedia("(width >= 48rem)").matches;
      whole.style.setProperty("--lift", `${stacked ? Math.max(over, el.offsetHeight / 2) : over}px`);
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(whole);
    if (!moving) {
      Object.assign(m, { value: 1, speed: 0, choice: null });
      paint();
      return () => sizes.disconnect();
    }

    const fromScroll = () => {
      const box = rail.getBoundingClientRect();
      // CSS decides whether the section is pinned; this only follows that decision.
      const pinned = getComputedStyle(rail.firstElementChild!).position === "sticky";
      return pinned ? pinnedTarget(-box.top, box.height - innerHeight) : passingTarget(el.parentElement!.getBoundingClientRect().top, innerHeight);
    };
    let pending = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      const next = settle(fromScroll(), m.choice);
      m.choice = next.choice;
      if (!m.held) Object.assign(m, spring(m.value, m.speed, next.target, dt));
      const still = !m.held && Math.abs(next.target - m.value) < 0.0008 && Math.abs(m.speed) < 0.002;
      if (still) Object.assign(m, { value: next.target, speed: 0 });
      paint();
      pending = still ? 0 : requestAnimationFrame(tick);
      if (still) last = 0;
    };
    const wake = () => {
      pending ||= requestAnimationFrame(tick);
    };
    m.wake = wake;
    m.value = fromScroll();
    paint();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    addEventListener("resize", measure);
    return () => {
      sizes.disconnect();
      removeEventListener("resize", measure);
      cancelAnimationFrame(pending);
      m.wake = () => {};
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [moving]);

  const choose = (choice: Choice) => {
    motor.current.choice = choice;
    motor.current.wake();
  };
  function down(event: PointerEvent<HTMLDivElement>) {
    if (!moving || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, from: motor.current.value, time: event.timeStamp, velocity: 0 };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    const m = motor.current;
    if (!d) return;
    const dx = event.clientX - d.x;
    if (!m.held) {
      // Becomes a gesture only when clearly horizontal.
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - d.y)) return;
      m.held = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    // Opens to the left, like a book cover; when closed, either direction opens it.
    const width = event.currentTarget.offsetWidth * 0.5;
    const pull = d.from > 0.5 ? -Math.abs(dx) : Math.abs(dx);
    const value = Math.min(1, Math.max(0, d.from + pull / width));
    const dt = Math.max(1, event.timeStamp - d.time) / 1000;
    d.velocity = d.velocity * 0.5 + ((value - m.value) / dt) * 0.5;
    d.time = event.timeStamp;
    m.value = value;
    m.wake();
  }
  function up(event: PointerEvent) {
    const d = drag.current;
    const m = motor.current;
    drag.current = null;
    if (!d || !m.held) return;
    m.held = false;
    const velocity = event.timeStamp - d.time > 80 ? 0 : d.velocity;
    m.speed = velocity;
    choose(release(m.value, velocity));
  }

  return (
    <div ref={track} className="rf-phone-track">
      <div className="rf-phone-stage">
        <div ref={frame} className="rf-phone-frame">
          {title}
          <div className="rf-phone-space">
            <div ref={device} className="rf-phone" data-moving={moving ? "" : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDragStart={(e) => e.preventDefault()}>
              <div className="rf-phone-half rf-phone-base">{photo}</div>
              <div className="rf-phone-half rf-phone-lid">
                <div className="rf-phone-face rf-phone-story">{children}</div>
                <div className="rf-phone-face rf-phone-cover" aria-hidden="true">
                  {cover}
                  <div className="rf-phone-lock">{lock}</div>
                </div>
              </div>
            </div>
          </div>
          <Glass className="rf-phone-button" style={moving ? undefined : { visibility: "hidden" }}>
            <button type="button" aria-expanded={open} onClick={() => choose(open ? "closed" : "open")} className="rf-button">{open ? text.close : text.open}</button>
          </Glass>
        </div>
      </div>
    </div>
  );
}
