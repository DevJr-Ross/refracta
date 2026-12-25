"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { useActive } from "../engine/use-active";
import { arrange, project, rotate, type Vec } from "./sphere";
import "./orbit.css";

interface Props {
  readonly words: readonly { readonly word: string; readonly group: string; readonly icon?: ReactNode }[];
  /** Group brought to the front, or null for all. */
  readonly chosen?: string | null;
}

const TILT = -0.28;
const SPIN = 0.16;

const styleFor = (p: Vec): CSSProperties => {
  const s = project(p);
  return { "--x": s.x.toFixed(3), "--y": s.y.toFixed(3), "--s": s.scale.toFixed(3), opacity: s.opacity.toFixed(3), zIndex: s.depth } as CSSProperties;
};

/** Ambient: screen readers read the list next to it, which must say the same. */
export function Orbit({ words, chosen = null }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const active = useActive(root);
  const groups = words.map((w) => w.group);
  const motion = useRef({ yaw: 0, pitch: TILT, spin: SPIN, tip: 0, held: false, time: 0, at: arrange(groups, null) });
  const drag = useRef<{ x: number; y: number; time: number } | null>(null);
  const key = groups.join();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = [...el.querySelectorAll<HTMLElement>("[data-word]")];
    const goal = arrange(key.split(","), chosen);
    const m = motion.current;
    const paint = () => {
      items.forEach((item, i) => {
        const s = project(rotate(m.at[i]!, m.yaw, m.pitch));
        item.style.setProperty("--x", s.x.toFixed(3));
        item.style.setProperty("--y", s.y.toFixed(3));
        item.style.setProperty("--s", s.scale.toFixed(3));
        item.style.opacity = s.opacity.toFixed(3);
        item.style.zIndex = String(s.depth);
      });
    };
    if (!active) {
      // Still: the filter keeps working, without the journey.
      m.at = goal;
      if (chosen) Object.assign(m, { yaw: 0, pitch: 0 });
      paint();
      return;
    }
    let last = 0;
    let frame = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016);
      last = now;
      m.time += dt;
      const ease = 1 - Math.exp(-4.5 * dt);
      m.at = m.at.map((p, i) => {
        const g = goal[i]!;
        return { x: p.x + (g.x - p.x) * ease, y: p.y + (g.y - p.y) * ease, z: p.z + (g.z - p.z) * ease };
      });
      if (!m.held) {
        const calm = Math.exp(-1.8 * dt);
        if (chosen) {
          // With a filter it sways facing you instead of going round. By the shortest way.
          const front = Math.round(m.yaw / (Math.PI * 2)) * Math.PI * 2 + Math.sin(m.time * 0.5) * 0.22;
          m.spin *= calm;
          m.yaw += m.spin * dt + (front - m.yaw) * (1 - Math.exp(-3 * dt));
          m.pitch += (Math.cos(m.time * 0.4) * 0.08 - m.pitch) * (1 - Math.exp(-3 * dt));
        } else {
          m.spin = SPIN + (m.spin - SPIN) * calm;
          m.tip *= calm;
          m.yaw += m.spin * dt;
          m.pitch += m.tip * dt + (TILT - m.pitch) * (1 - Math.exp(-0.6 * dt));
        }
      }
      paint();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active, chosen, key]);

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!active || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    motion.current.held = true;
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const m = motion.current;
    const radius = event.currentTarget.offsetWidth / 2;
    const dt = Math.max(1, event.timeStamp - d.time) / 1000;
    const [dx, dy] = [(event.clientX - d.x) / radius, -(event.clientY - d.y) / radius];
    m.yaw += dx;
    m.pitch = Math.max(-1, Math.min(1, m.pitch + dy));
    m.spin = m.spin * 0.4 + (dx / dt) * 0.6;
    m.tip = m.tip * 0.4 + (dy / dt) * 0.6;
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
  }
  function up(event: PointerEvent) {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    const m = motion.current;
    m.held = false;
    if (event.timeStamp - d.time > 80) Object.assign(m, { spin: 0, tip: 0 });
    m.spin = Math.max(-9, Math.min(9, m.spin));
  }

  const start = arrange(groups, null);
  return (
    <div ref={root} aria-hidden="true" data-orbit={active ? "active" : "still"} className="rf-orbit" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onMouseDown={(e) => e.preventDefault()}>
      {words.map(({ word, group, icon }, i) => (
        <span key={`${group}-${word}`} data-word={group} style={styleFor(rotate(start[i]!, 0, TILT))}>{icon}{word}</span>
      ))}
    </div>
  );
}
