"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useGraphics } from "../engine/provider";
import "./quotes.css";

export interface Quote { readonly id: string; readonly text: string; readonly author: string; readonly role?: string; readonly href?: string; /** Placeholder text: shows a visible label. Never publish it as real. */ readonly example?: boolean }
interface Props {
  readonly quotes: readonly Quote[];
  readonly text?: { readonly list: string; readonly one: string; readonly previous: string; readonly next: string; readonly of: string; readonly project: string; readonly example: string; readonly stop: string; readonly start: string };
}
/** Time for each quote. Long ones get more. */
const time = (q: Quote) => 2250 + q.text.length * 14;

/** Moves on when the bar fills, and holds where it was under the mouse, with focus, off screen, paused or by its button. Without JavaScript all are in view. */
export function Quotes({ quotes, text = { list: "Quotes", one: "Quote", previous: "Previous", next: "Next", of: "of", project: "See the project", example: "Example", stop: "Stop changing", start: "Change automatically" } }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  /** Where it is going while the slide has not ended: clicks in a row count from here. */
  const wanted = useRef<number | null>(null);
  const arrival = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [index, setIndex] = useState(0);
  const [spoken, setSpoken] = useState("");
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const { paused, reducedMotion } = useGraphics();
  const still = paused || reducedMotion;
  const running = !stopped && !held && seen && !still && quotes.length > 1;

  useEffect(() => {
    const box = track.current!;
    const items = [...box.children] as HTMLElement[];
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const item = e.target as HTMLElement;
        if (wanted.current === null) setIndex(items.indexOf(item));
        // First time only.
        if (item.dataset.words === "wait") item.dataset.words = "enter";
      }
    }, { threshold: 0.6 });
    items.forEach((item) => {
      // What is already seen is never hidden again.
      const r = item.getBoundingClientRect();
      if (r.top > innerHeight || r.left >= box.getBoundingClientRect().right - 1) item.dataset.words = "wait";
      watch.observe(item);
    });
    const near = new IntersectionObserver(([e]) => setSeen(Boolean(e?.isIntersecting)), { threshold: 0.4 });
    near.observe(root.current!);
    return () => {
      clearTimeout(arrival.current);
      watch.disconnect();
      near.disconnect();
      items.forEach((item) => delete item.dataset.words);
    };
  }, []);

  function show(to: number) {
    const box = track.current!;
    wanted.current = to;
    setIndex(to);
    clearTimeout(arrival.current);
    arrival.current = setTimeout(() => (wanted.current = null), 900);
    box.scrollTo({ left: (box.children[to] as HTMLElement).offsetLeft - (box.children[0] as HTMLElement).offsetLeft, behavior: document.documentElement.hasAttribute("data-still") ? "instant" : "smooth" });
  }
  function go(by: number) {
    const next = ((wanted.current ?? index) + by + quotes.length) % quotes.length;
    show(next);
    // Only what the person asked for is announced, not every automatic change.
    setSpoken(`${text.one} ${next + 1} ${text.of} ${quotes.length}`);
  }

  return (
    <div ref={root} className="rf-quotes" data-running={running ? "" : undefined} data-auto={still ? undefined : ""} onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)} onFocus={(e) => {
      if (e.target.matches(":focus-visible")) setHeld(true);
      const at = [...track.current!.children].findIndex((li) => li.contains(e.target));
      if (at >= 0 && at !== index) show(at);
    }} onBlur={() => setHeld(false)}>
      <ul ref={track} tabIndex={0} aria-label={text.list} className="rf-quotes-track">
        {quotes.map((q) => {
          const words = q.text.split(" ");
          return (
            <li key={q.id} onAnimationEnd={(e) => { if ((e.target as HTMLElement).dataset.last) e.currentTarget.dataset.words = "done"; }}>
              <figure>
                {q.example && <p className="rf-label rf-quote-example">{text.example}</p>}
                <blockquote>
                  <p style={{ "--count": words.length } as CSSProperties}>
                    {words.map((w, i) => <span key={i}><span className="rf-word" data-last={i === words.length - 1 || undefined} style={{ "--i": i } as CSSProperties}>{w}</span>{" "}</span>)}
                  </p>
                </blockquote>
                <figcaption>
                  <strong>{q.author}</strong>
                  {q.role && <span className="rf-muted">{q.role}</span>}
                  {q.href && <a href={q.href} className="rf-link">{text.project}<span className="rf-sr-only"> {q.role ?? q.author}</span></a>}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
      {quotes.length > 1 && (
        <div className="rf-quotes-controls">
          <button type="button" aria-label={text.previous} onClick={() => go(-1)} className="rf-step"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 3 5 8l5 5" /></svg></button>
          <button type="button" aria-label={text.next} onClick={() => go(1)} className="rf-step"><svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m6 3 5 5-5 5" /></svg></button>
          <span aria-hidden="true" className="rf-quote-marks">{quotes.map((q, i) => <i key={q.id} data-on={i === index ? "" : undefined} onAnimationEnd={() => show((i + 1) % quotes.length)} style={{ "--time": `${time(q)}ms` } as CSSProperties} />)}</span>
          {!still && <button type="button" onClick={() => setStopped(!stopped)} aria-label={stopped ? text.start : text.stop} className="rf-step rf-quote-stop">
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path d={stopped ? "M4.5 2.5v11l9-5.500z" : "M3.5 2.5h3v11h-3zM9.500 2.500h3v11h-3z"} /></svg>
          </button>}
          <p role="status" className="rf-sr-only">{spoken}</p>
        </div>
      )}
    </div>
  );
}
