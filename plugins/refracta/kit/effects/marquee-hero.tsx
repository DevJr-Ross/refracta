"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Stage } from "../engine/stage";
import type { LoadRenderer } from "../engine/renderer";
import { createMarquee, PITCH, SHEET } from "./marquee";
import { playIntro } from "./marquee-intro";
import "./marquee-hero.css";

interface Props {
  /** Up to three rows of picture addresses, about five each, 4:3. */
  readonly rows: readonly (readonly string[])[];
  /** Pictures in grey, so colour appears only where light bends. */
  readonly mono?: boolean;
  /** Needs GSAP. */
  readonly intro?: boolean;
  readonly children: ReactNode;
}

/** The rows are decoration: text and actions sit on top, in HTML. */
export function MarqueeHero({ rows, mono = true, intro = true, children }: Props) {
  const [marquee] = useState(createMarquee);
  const [load] = useState<LoadRenderer>(() => async () => ({ create: (await import("./marquee-gl")).createFor(marquee, { rows, mono }) }));
  const pointer = useRef<{ x: number; time: number; velocity: number } | null>(null);

  const root = useRef<HTMLDivElement>(null);
  useEffect(() => (intro ? playIntro(root.current!, marquee) : undefined), [intro, marquee]);

  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    const row = Math.floor((event.clientY - box.top - box.height / 2) / (box.height * PITCH) + 1.5);
    event.currentTarget.setPointerCapture(event.pointerId);
    marquee.grab(Math.max(0, Math.min(2, row)));
    pointer.current = { x: event.clientX, time: event.timeStamp, velocity: 0 };
  }
  function move(event: PointerEvent) {
    const p = pointer.current;
    if (!p) return;
    const dx = event.clientX - p.x;
    const dt = Math.max(1, event.timeStamp - p.time) / 1000;
    marquee.drag(dx);
    pointer.current = { x: event.clientX, time: event.timeStamp, velocity: p.velocity * 0.4 + (dx / dt) * 0.6 };
  }
  function up(event: PointerEvent) {
    const p = pointer.current;
    if (!p) return;
    pointer.current = null;
    // Still before release: no push.
    marquee.release(event.timeStamp - p.time > 80 ? 0 : p.velocity);
  }

  const poster = (
    <div className="rf-marquee-poster" data-mono={mono ? "" : undefined}>
      {SHEET.shift.map((shift, r) => {
        const row = rows[r % rows.length]!;
        return (
          <div key={r} style={{ "--row": r, "--shift": shift } as CSSProperties}>
            {[0, 1, 2].flatMap((turn) => row.map((src) => <img key={`${turn}-${src}`} src={src} alt="" width={240} height={180} decoding="async" fetchPriority="low" draggable={false} />))}
          </div>
        );
      })}
    </div>
  );
  return (
    <div className="rf-hero" data-intro={intro ? undefined : "done"}>
      <div ref={root} aria-hidden="true" className="rf-hero-rows" onMouseDown={(event) => event.preventDefault() /* dragging a row does not select the text */} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <Stage b={load} maxDpr={1.5} poster={poster} />
      </div>
      <div className="rf-hero-text">{children}</div>
    </div>
  );
}
