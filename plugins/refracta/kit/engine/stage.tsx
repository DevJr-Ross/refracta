"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createGovernor } from "./governor";
import type { Level } from "./level";
import type { LoadRenderer, Renderer } from "./renderer";
import { graphics, joinArbiter } from "./store";
import type { Turn } from "./arbiter";
import { requestWhenNear, useGraphics } from "./provider";
import "./engine.css";

// Bundlers replace this at build time. Declared here so that projects without Node types compile.
declare const process: { readonly env: { readonly NODE_ENV?: string } };

interface Props {
  /** Level C: always underneath, never dependent on the canvas. */
  readonly poster: ReactNode;
  readonly a?: LoadRenderer;
  readonly b?: LoadRenderer;
  /** Resolution cap for effects that gain nothing from more. */
  readonly maxDpr?: number;
  /** Covered by something else: stays as it is, without drawing. */
  readonly idle?: boolean;
  readonly className?: string;
}

export function Stage({ poster, a, b, maxDpr = 2, idle = false, className = "" }: Props) {
  const { level } = useGraphics();
  const load = level === "a" ? (a ?? b) : level === "b" ? b : undefined;
  const used: Level = level === "a" && a ? "a" : "b";
  const [turn, setTurn] = useState<Turn>("released");
  const [drawn, setDrawn] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const cancel = requestWhenNear(el);
    const seat = joinArbiter(id, setTurn);
    const visible = new IntersectionObserver(
      ([e]) => e && seat.report({ area: e.intersectionRect.width * e.intersectionRect.height }),
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    const near = new IntersectionObserver(([e]) => e && seat.report({ near: e.isIntersecting }), { rootMargin: "100% 0px" });
    visible.observe(el);
    near.observe(el);
    return () => {
      cancel();
      visible.disconnect();
      near.disconnect();
      seat.leave();
    };
  }, [id]);

  return (
    <div ref={root} className={`rf-stage ${className}`} data-stage={load ? turn : "poster"} data-drawn={drawn ? "" : undefined}>
      {/* Leaves slowly and returns at once: if the canvas fails there is never a blank instant. */}
      <div className="rf-stage-poster">{poster}</div>
      {load && turn !== "released" && <Surface key={used} level={used} load={load} active={turn === "active" && !idle} maxDpr={maxDpr} onDrawn={setDrawn} />}
    </div>
  );
}

interface SurfaceProps {
  readonly level: Level;
  readonly load: LoadRenderer;
  readonly active: boolean;
  readonly maxDpr: number;
  readonly onDrawn: (drawn: boolean) => void;
}

function Surface({ level, load, active, maxDpr, onDrawn }: SurfaceProps) {
  const host = useRef<HTMLDivElement>(null);
  const [renderer, setRenderer] = useState<Renderer>();
  const [governor] = useState(() => createGovernor(Math.min(devicePixelRatio || 1, maxDpr)));
  const seconds = useRef(0);

  // The still image returns in the same paint the canvas leaves in: never a blank instant.
  useLayoutEffect(() => {
    let alive = true;
    let current: Renderer | undefined;
    // A new canvas per mount: a lost or released context cannot be reused.
    const canvas = document.createElement("canvas");
    canvas.className = "rf-stage-canvas";
    host.current!.append(canvas);
    const fail = (reason: unknown) => {
      if (!alive) return;
      if (process.env.NODE_ENV === "development") console.warn(`Refracta: level ${level} unavailable.`, reason);
      graphics.lower(level);
    };
    load()
      .then(({ create }) => create(canvas))
      .then((r) => {
        if (!alive) return r.dispose();
        current = r;
        void r.lost.then(fail);
        setRenderer(r);
      })
      .catch(fail);
    return () => {
      alive = false;
      current?.dispose();
      canvas.remove();
      onDrawn(false);
    };
  }, [level, load, onDrawn]);

  useEffect(() => {
    const el = host.current;
    if (!el || !renderer) return;
    const fit = () => renderer.resize(Math.max(1, Math.round(el.clientWidth * governor.dpr)), Math.max(1, Math.round(el.clientHeight * governor.dpr)));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    if (!active) return () => observer.disconnect();

    let last = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const ms = last ? now - last : 0;
      last = now;
      seconds.current += Math.min(ms, 100) / 1000;
      try {
        renderer.draw(seconds.current);
      } catch (error) {
        if (process.env.NODE_ENV === "development") console.warn("Refracta: drawing failed.", error);
        graphics.lower(level);
        return;
      }
      onDrawn(true);
      const verdict = ms ? governor.feed(ms) : "keep";
      if (verdict === "lower-dpr") fit();
      if (verdict === "lower-level") return graphics.lower(level);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [active, governor, level, onDrawn, renderer]);

  return (
    <div
      ref={host}
      aria-hidden="true"
      className="rf-stage-surface"
    />
  );
}
