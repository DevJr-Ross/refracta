"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { spring } from "./spring";
import { useGraphics } from "../engine/provider";
import { placeOf, shareFor, targetAt } from "./stack";
import "./iso-stack.css";

export interface StackItem { readonly id: string; readonly title: string; readonly meta?: string; readonly text?: string; /** A picture; without one, `mark` is drawn large instead. */ readonly image?: ReactNode; readonly mark?: string }

interface Props {
  readonly title?: ReactNode;
  readonly items: readonly StackItem[];
  readonly text?: { readonly previous: string; readonly next: string; readonly controls: string; readonly of: string };
}

/** The list never changes. CSS decides whether it is a timeline or a stack; this only follows scroll. */
export function IsoStack({ title, items, text = { previous: "Previous", next: "Next", controls: "Choose an item", of: "of" } }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  const [spoken, setSpoken] = useState("");
  const { paused } = useGraphics();
  const last = items.length - 1;

  useEffect(() => {
    const rail = track.current;
    const cards = [...(list.current?.children ?? [])] as HTMLElement[];
    if (!rail || !cards.length) return;
    const pinned = () => getComputedStyle(rail.firstElementChild!).position === "sticky";
    const state = { value: 0, speed: 0 };
    let frame = 0;
    let before = 0;
    let moved = 0;

    const target = () => {
      const box = rail.getBoundingClientRect();
      const wanted = targetAt(-box.top / Math.max(1, box.height - innerHeight), last);
      // Still for a moment, or paused: settles on the nearest item without moving the page.
      return paused || performance.now() - moved > 140 ? Math.round(wanted) : wanted;
    };
    const paint = () => {
      cards.forEach((item, i) => {
        const p = placeOf(i, state.value);
        const s = item.style;
        s.setProperty("--x", p.x.toFixed(4));
        s.setProperty("--y", p.y.toFixed(4));
        s.setProperty("--skew", `${p.skew.toFixed(2)}deg`);
        s.setProperty("--scale", p.scale.toFixed(4));
        s.setProperty("--text", p.text.toFixed(3));
        s.setProperty("--order", String(p.order));
        s.setProperty("--shown", p.shown ? "visible" : "hidden");
      });
      setCurrent(Math.round(state.value));
    };
    const tick = (now: number) => {
      const goal = target();
      if (paused) Object.assign(state, { value: goal, speed: 0 });
      else Object.assign(state, spring(state.value, state.speed, goal, before ? (now - before) / 1000 : 1 / 60));
      before = now;
      const still = Math.abs(goal - state.value) < 0.001 && Math.abs(state.speed) < 0.003 && now - moved > 160;
      if (still) Object.assign(state, { value: goal, speed: 0 });
      paint();
      frame = still ? 0 : requestAnimationFrame(tick);
      if (still) before = 0;
    };
    const wake = () => {
      moved = performance.now();
      if (pinned()) frame ||= requestAnimationFrame(tick);
    };
    state.value = Math.round(target());
    paint();
    // Own layers only when the section is near.
    const stage = rail.firstElementChild!;
    const near = new IntersectionObserver(([e]) => stage.toggleAttribute("data-near", Boolean(e?.isIntersecting)), { rootMargin: "50% 0px" });
    near.observe(rail);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      near.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, [last, paused]);

  function go(index: number) {
    const rail = track.current;
    if (!rail || index < 0 || index > last) return;
    const box = rail.getBoundingClientRect();
    const top = box.top + scrollY + (box.height - innerHeight) * shareFor(index, last);
    scrollTo({ top, behavior: paused ? "instant" : "smooth" });
    setSpoken(`${index + 1} ${text.of} ${items.length}: ${items[index]!.title}`);
  }
  function keys(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    go(current + step);
  }
  function pick(event: MouseEvent<HTMLOListElement>) {
    const card = (event.target as Element).closest(".rf-milestone-card");
    const item = card?.closest("li");
    if (item && getComputedStyle(track.current!.firstElementChild!).position === "sticky") go([...event.currentTarget.children].indexOf(item));
  }

  return (
    <div ref={track} className="rf-path-track">
      <div className="rf-path-stage">
        <div className="rf-path-title">{title}</div>
        <ol ref={list} className="rf-path-list" onClick={pick}>
          {items.map((item) => (
            <li key={item.id} className="rf-milestone">
              <div className="rf-milestone-text">
                {item.meta && <p className="rf-label rf-muted">{item.meta}</p>}
                <h3 className="rf-milestone-title">{item.title}</h3>
                {item.text && <p className="rf-milestone-note">{item.text}</p>}
              </div>
              <div className="rf-milestone-card" data-photo={item.image ? "" : undefined}>
                {item.image ? <div className="rf-photo">{item.image}</div> : <div aria-hidden="true" className="rf-milestone-mark">{item.mark ?? item.meta}</div>}
              </div>
            </li>
          ))}
        </ol>
        <div role="group" aria-label={text.controls} className="rf-path-controls" onKeyDown={keys}>
          <button type="button" className="rf-step rf-path-step" aria-label={text.previous} aria-disabled={current === 0} onClick={() => go(current - 1)}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
          </button>
          <p className="rf-label rf-path-count" aria-hidden="true">{current + 1} / {items.length}</p>
          <button type="button" className="rf-step rf-path-step" aria-label={text.next} aria-disabled={current === last} onClick={() => go(current + 1)}>
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
          </button>
        </div>
        <p role="status" className="rf-sr-only">{spoken}</p>
      </div>
    </div>
  );
}
