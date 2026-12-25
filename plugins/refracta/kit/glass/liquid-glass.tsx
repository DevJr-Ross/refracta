"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import type { LoadRenderer } from "../engine/renderer";
import { Stage } from "../engine/stage";
import "./liquid-glass.css";

/** The canvas under a group of cards. `cards` is read in every frame, so they can move, melt and leave. */
export function LiquidField({ cards }: { cards: () => readonly HTMLElement[] }) {
  const read = useRef(cards);
  const [load] = useState<LoadRenderer>(() => async () => ({ create: (await import("./liquid-gpu")).createFor(() => read.current()) }));
  return (
    <div aria-hidden="true" className="rf-liquid-sky">
      <div><Stage a={load} maxDpr={1.5} poster={<div className="rf-liquid-glow" />} /></div>
    </div>
  );
}

/** Cards of liquid glass that melt into each other when they come close. Up to 12 on screen; the content stays real HTML. */
export function LiquidGlass({ children, className = "" }: { children: ReactNode; className?: string }) {
  const list = useRef<HTMLUListElement>(null);
  return (
    <div className={`rf-liquid rf-dark ${className}`}>
      <LiquidField cards={() => [...(list.current?.children ?? [])] as HTMLElement[]} />
      <ul ref={list} className="rf-liquid-grid">{Children.map(children, (child) => <li className="rf-liquid-card">{child}</li>)}</ul>
    </div>
  );
}
