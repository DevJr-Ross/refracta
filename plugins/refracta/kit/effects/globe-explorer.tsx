"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Stage } from "../engine/stage";
import type { LoadRenderer } from "../engine/renderer";
import { requestWhenNear, useGraphics } from "../engine/provider";
import type { Slide } from "../motion/ring";
import { createGlobe, FOV, middle, pick, place, type Tile } from "./globe";
import "./globe-explorer.css";

interface Props {
  /** Up to 60 screens in all. */
  readonly groups: readonly { readonly id: string; readonly slides: readonly Slide[] }[];
  /** Group to dive into, or null to stay outside. */
  readonly chosen: string | null;
  /** Something is open over it: the canvas stops. */
  readonly idle?: boolean;
  readonly onChoose: (group: string) => void;
  /** The camera got there: open your reader now. */
  readonly onArrive?: () => void;
  /** Shown without WebGPU and on narrow screens: a Ring or a Shelf of the same screens. */
  readonly fallback: ReactNode;
}

/** Screens on a globe you can turn and dive into. It is decoration for screen readers and keyboards: keep a list of buttons beside it that sets `chosen`. */
export function GlobeExplorer({ groups, chosen: chosenId, idle = false, onChoose, onArrive, fallback }: Props) {
  const { level } = useGraphics();
  const root = useRef<HTMLDivElement>(null);
  const chosen = groups.findIndex((g) => g.id === chosenId);
  useEffect(() => requestWhenNear(root.current!), []);
  const box = useRef<HTMLDivElement>(null);
  const focus = useRef({ over: -1, group: -1 });
  const arrive = useRef(onArrive);
  const drag = useRef<{ x: number; y: number; time: number; vx: number; vy: number; moved: boolean } | null>(null);
  const [globe] = useState(createGlobe);
  const { tiles, homes } = useMemo(() => {
    const zones = place(groups.map((g) => g.slides.length));
    return {
      homes: zones.map(middle),
      tiles: zones.flatMap((zone, group) => zone.map((at, i) => {
        const slide = groups[group]!.slides[i]!;
        return { at, group, src: slide.src, half: slide.height > slide.width ? [0.132, 0.22] : [0.226, 0.17] } as Tile & { group: number; src: string };
      })),
    };
  }, [groups]);
  const [load] = useState<LoadRenderer>(() => async () => ({
    create: (await import("./globe-gpu")).createFor({ globe, tiles, focus: () => focus.current, onArrive: () => arrive.current?.() }),
  }));

  useEffect(() => void (arrive.current = onArrive), [onArrive]);
  useEffect(() => {
    focus.current = { over: -1, group: chosen };
    globe.dive(chosen < 0 ? null : homes[chosen]!);
  }, [chosen, globe, homes]);

  function over(event: PointerEvent) {
    const r = box.current!.getBoundingClientRect();
    return pick(tiles, globe.now, (event.clientX - r.left - r.width / 2) / (r.height / 2), -(event.clientY - r.top - r.height / 2) / (r.height / 2));
  }
  function down(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0) return;
    globe.grab();
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, vx: 0, vy: 0, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d) {
      const now = over(event);
      focus.current.over = now;
      event.currentTarget.style.cursor = now < 0 ? "" : "pointer";
      return;
    }
    const [dx, dy] = [event.clientX - d.x, event.clientY - d.y];
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    // The surface in front follows the hand.
    const k = (2 * (globe.now.dist - 1)) / FOV / box.current!.offsetHeight;
    const dt = Math.max(1, event.timeStamp - d.time) / 1000;
    globe.drag(dx * k, dy * k);
    Object.assign(d, { x: event.clientX, y: event.clientY, time: event.timeStamp, moved: true, vx: d.vx * 0.5 + ((dx * k) / dt) * 0.5, vy: d.vy * 0.5 + ((dy * k) / dt) * 0.5 });
  }
  function up(event: PointerEvent<HTMLElement>) {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const fresh = event.timeStamp - d.time < 80;
    globe.release(fresh ? d.vx : 0, fresh ? d.vy : 0);
    if (d.moved || event.type === "pointercancel") return;
    const hit = over(event);
    if (hit >= 0) onChoose(groups[tiles[hit]!.group]!.id);
  }

  return (
    <div ref={root} className="rf-globe-root" data-globe={level === "a" ? "" : undefined}>
      <div className="rf-globe-fallback">{fallback}</div>
      {level === "a" && <div ref={box} aria-hidden="true" className="rf-globe" data-idle={idle ? "" : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => (focus.current.over = -1)}>
      <Stage a={load} idle={idle} maxDpr={1.75} poster={null} />
      </div>}
    </div>
  );
}
