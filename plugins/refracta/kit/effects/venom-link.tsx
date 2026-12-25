"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { useGraphics } from "../engine/provider";
import "../ui/button.css";
import "./venom-link.css";

/** Where it starts to react, and how far it holds once stuck. */
const REACH = 170;
/** Sticks only with the cursor right by the edge, or over the button. */
const NEAR = 30;
/** Until it sticks it stretches towards the cursor but never goes past this. */
const LIMIT = 58;
const HOLD = 270;
const PAD = 300;
/** Time with the cursor almost still until the liquid grabs it. */
const GRIP = 160;
const STRANDS = 9;

interface Point { x: number; y: number }

/** Point of the pill's edge nearest to the cursor, and the normal there. */
function nearest(p: Point, w: number, h: number) {
  const r = h / 2;
  const cx = Math.max(r, Math.min(w - r, p.x));
  const dx = p.x - cx;
  const dy = p.y - r;
  const d = Math.hypot(dx, dy) || 1;
  const n = { x: dx / d, y: dy / d };
  return { at: { x: cx + n.x * r, y: r + n.y * r }, n, distance: d - r };
}

/** A strand that starts thick and concave at the edge and ends thin at the tip. */
function strand(ctx: CanvasRenderingContext2D, from: Point, bend: Point, to: Point, base: number, tip: number) {
  const steps = 14;
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * from.x + 2 * u * t * bend.x + t * t * to.x;
    const y = u * u * from.y + 2 * u * t * bend.y + t * t * to.y;
    const tx = 2 * u * (bend.x - from.x) + 2 * t * (to.x - bend.x);
    const ty = 2 * u * (bend.y - from.y) + 2 * t * (to.y - bend.y);
    const l = Math.hypot(tx, ty) || 1;
    const half = tip + (base - tip) * u ** 5 + base * 0.12 * u;
    left.push({ x: x - (ty / l) * half, y: y + (tx / l) * half });
    right.unshift({ x: x + (ty / l) * half, y: y - (tx / l) * half });
  }
  ctx.beginPath();
  [...left, ...right].forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
  ctx.fill();
}

/** A normal link with a liquid layer that stretches to the mouse. One or two per page: it is the main action. */
export function VenomLink({ href, light = false, onClick, children }: { href: string; light?: boolean; onClick?: (event: MouseEvent<HTMLAnchorElement>) => void; children: ReactNode }) {
  const root = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { paused, reducedMotion } = useGraphics();

  useEffect(() => {
    const el = root.current;
    const surface = canvas.current;
    const ctx = surface?.getContext("2d");
    if (!el || !surface || !ctx || paused || reducedMotion || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let last = 0;
    let amount = 0;
    let speed = 0;
    let goal = 0;
    let cursor: Point = { x: 0, y: 0 };
    let tip: Point | undefined;
    let drift: Point = { x: 0, y: 0 };
    // Stuck: the cursor stayed near and still. From then on the strands follow it until they snap.
    let stuck = false;
    let grip = 0;
    let rest: Point = { x: 0, y: 0 };
    let restAt = 0;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    surface.width = (w + PAD * 2) * dpr;
    surface.height = (h + PAD * 2) * dpr;

    const clear = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, surface.width, surface.height);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      // Critically damped spring: stretches without bounce and pulls back from where it is.
      if (Math.hypot(cursor.x - rest.x, cursor.y - rest.y) > 7) {
        rest = { ...cursor };
        restAt = now;
      }
      if (!stuck && goal > 0 && now - restAt > GRIP && nearest(cursor, w, h).distance < NEAR) stuck = true;
      if (stuck) goal = goal === 0 ? 0 : 1;
      if (goal === 0) stuck = false;
      surface.dataset.stuck = `${stuck}`;
      grip += ((stuck ? 1 : 0) - grip) * (1 - Math.exp(-(stuck ? 9 : 14) * dt));
      const k = goal > amount ? 190 : 260;
      speed += (k * (goal - amount) - 2 * Math.sqrt(k) * speed) * dt;
      amount += speed * dt;
      tip ??= { ...cursor };
      const pull = 1 - Math.exp(-(16 + grip * 26) * dt);
      drift = { x: drift.x * 0.86 + (cursor.x - tip.x) * 0.05, y: drift.y * 0.86 + (cursor.y - tip.y) * 0.05 };
      tip = { x: tip.x + (cursor.x - tip.x) * pull, y: tip.y + (cursor.y - tip.y) * pull };

      clear();
      if (goal === 0 && amount < 0.004) {
        amount = speed = frame = 0;
        tip = undefined;
        surface.dataset.active = "false";
        return;
      }
      ctx.setTransform(dpr, 0, 0, dpr, PAD * dpr, PAD * dpr);
      // White in difference mode: black on light, white on dark, and the text underneath inverts and stays readable.
      ctx.fillStyle = ctx.strokeStyle = "#fff";
      const { at, n, distance } = nearest(tip, w, h);
      // Free, it stays half way and never reaches the cursor; stuck, it goes all the way.
      const free = distance > 0 ? Math.min(LIMIT, distance * 0.62) : distance;
      const aim = { x: at.x + n.x * free + (tip.x - at.x - n.x * free) * grip, y: at.y + n.y * free + (tip.y - at.y - n.y * free) * grip };
      const side = { x: -n.y, y: n.x };
      const length = Math.hypot(aim.x - at.x, aim.y - at.y);
      // The more it stretches, the thinner it gets.
      const thin = 1 - 0.5 * Math.min(1, length / HOLD);
      const ends: Point[] = [];
      for (let i = 0; i < STRANDS; i++) {
        const s = (i / (STRANDS - 1)) * 2 - 1;
        const wave = Math.sin(now * 0.0021 + i * 2.4);
        const root = nearest({ x: at.x + side.x * s * 36 + n.x * 6, y: at.y + side.y * s * 36 + n.y * 6 }, w, h);
        const start = { x: root.at.x - root.n.x * 4, y: root.at.y - root.n.y * 4 };
        // Not all reach the cursor: outer ones are shorter and each breathes at its own pace.
        const loose = (0.84 + 0.12 * wave) * (1 - 0.3 * Math.abs(s) * ((i * 7) % 3) / 2);
        const stretch = Math.min(1, amount * (loose + (1 - loose) * grip));
        const end = { x: start.x + (aim.x + side.x * s * (11 - 7 * grip) - start.x) * stretch, y: start.y + (aim.y + side.y * s * (11 - 7 * grip) - start.y) * stretch };
        const bow = -s * 0.1 * length + wave * 6;
        const middle = { x: (start.x + end.x) / 2 + side.x * bow - drift.x * 2.2, y: (start.y + end.y) / 2 + side.y * bow - drift.y * 2.2 };
        strand(ctx, start, middle, end, 7 * (1 - Math.abs(s) * 0.45) * thin, (i % 3 === 1 ? 1.5 : 0.7) + 1.6 * grip * thin);
        ends.push({ x: (start.x + 2 * middle.x + end.x) / 4, y: (start.y + 2 * middle.y + end.y) / 4 });
      }
      // A fine web between neighbouring strands.
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let i = 1; i < ends.length; i += 2) {
        ctx.moveTo(ends[i - 1]!.x, ends[i - 1]!.y);
        ctx.quadraticCurveTo((ends[i - 1]!.x + ends[i]!.x) / 2 - n.x * 6, (ends[i - 1]!.y + ends[i]!.y) / 2 - n.y * 6, ends[i]!.x, ends[i]!.y);
      }
      ctx.stroke();
      // The mass that swells the edge, where strands come out.
      ctx.beginPath();
      ctx.ellipse(at.x - n.x * 9, at.y - n.y * 9, 10 + 9 * amount, 19, Math.atan2(n.y, n.x), 0, Math.PI * 2);
      ctx.fill();
      // The drop that stays on the cursor.
      if (grip > 0.02 && length > 6) {
        ctx.beginPath();
        ctx.ellipse(aim.x, aim.y, 9 * grip * (0.75 + thin * 0.35), 7 * grip * (0.75 + thin * 0.35), Math.atan2(aim.y - at.y, aim.x - at.x), 0, Math.PI * 2);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };

    const onMove = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const p = { x: event.clientX - box.left, y: event.clientY - box.top };
      const { distance } = nearest(p, w, h);
      goal = stuck ? (distance < HOLD ? 1 : 0) : distance < REACH ? Math.min(1, (REACH - distance) / 90) : 0;
      if (goal > 0) cursor = p;
      if (goal > 0 && !frame) {
        surface.dataset.active = "true";
        last = restAt = performance.now();
        rest = { ...p };
        frame = requestAnimationFrame(draw);
      }
    };
    const leave = () => { goal = 0; };
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("blur", leave);
    return () => {
      cancelAnimationFrame(frame);
      clear();
      surface.dataset.active = "false";
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("blur", leave);
    };
  }, [paused, reducedMotion]);

  return (
    <span ref={root} data-venom className="rf-venom-root">
      <canvas ref={canvas} aria-hidden="true" data-active="false" className="rf-venom-ink" style={{ inset: -PAD, width: `calc(100% + ${PAD * 2}px)`, height: `calc(100% + ${PAD * 2}px)`, maxWidth: "none" }} />
      <a href={href} onClick={onClick} data-light={light ? "" : undefined} data-kind="solid" className="rf-button rf-venom">{children}</a>
    </span>
  );
}
