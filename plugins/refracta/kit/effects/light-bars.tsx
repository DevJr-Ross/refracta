"use client";

import type { CSSProperties } from "react";
import { Stage } from "../engine/stage";
import { pyramid } from "./bars";
import "./light-bars.css";

const load = () => import("./bars-gpu");

/** Nine bars of light, the loudest colour in the system: keep it for one place, usually the end of the page. */
export function LightBars({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`rf-bars ${className}`}>
      <Stage a={load} maxDpr={1.5} poster={<div className="rf-bars-poster">{pyramid.map((h, i) => <span key={i} style={{ "--h": h } as CSSProperties} />)}</div>} />
    </div>
  );
}
