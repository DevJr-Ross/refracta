"use client";

import { useEffect, useRef, useState } from "react";
import { requestWhenNear, useGraphics } from "../engine/provider";
import "./page-reader.css";

/** Cut pictures taller than about 4000 px into strips: GPUs have a texture limit, and strips load as needed. */
export interface Strip { readonly src: string; readonly width: number; readonly height: number }
interface Props { readonly strips: readonly Strip[]; readonly label: string; readonly start?: string; /** A phone screen: narrow frame. */ readonly phone?: boolean }

/** Page scroll passes over it. Only after a tap, or with focus, does the picture move inside. */
export function PageReader({ strips, label, start = "Tap to scroll", phone = false }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const { level, paused, reducedMotion } = useGraphics();
  const folds = level !== "c" && !paused && !reducedMotion;

  useEffect(() => (frame.current ? requestWhenNear(frame.current) : undefined), []);

  useEffect(() => {
    const box = scroller.current;
    const host = frame.current;
    if (!box || !host) return;
    // Without the curl, the edges fade only where there is more to see.
    const read = () => {
      const left = box.scrollHeight - box.clientHeight - box.scrollTop;
      host.style.setProperty("--above", Math.min(1, box.scrollTop / 80).toFixed(3));
      host.style.setProperty("--below", Math.min(1, Math.max(0, left) / 80).toFixed(3));
    };
    read();
    box.addEventListener("scroll", read, { passive: true });
    const sizes = new ResizeObserver(read);
    sizes.observe(box);
    return () => {
      box.removeEventListener("scroll", read);
      sizes.disconnect();
    };
  }, []);

  // At the end of the picture the wheel passes to the page at once. Firefox alone stayed stuck inside.
  useEffect(() => {
    const box = scroller.current;
    if (!active || !box) return;
    const pass = (e: WheelEvent) => {
      const over = e.deltaY > 0 ? box.scrollHeight - box.clientHeight - box.scrollTop < 1 : box.scrollTop < 1;
      if (e.ctrlKey || !e.deltaY || !over) return;
      e.preventDefault();
      scrollBy({ top: e.deltaY * [1, 20, innerHeight][e.deltaMode]!, behavior: "instant" });
    };
    box.addEventListener("wheel", pass, { passive: false });
    return () => box.removeEventListener("wheel", pass);
  }, [active]);

  useEffect(() => {
    if (!folds || !canvas.current || !scroller.current || !frame.current) return;
    const [el, box, host] = [canvas.current, scroller.current, frame.current];
    let stop = () => {};
    let cancelled = false;
    // Preparing the curl costs a moment: wait for the picture to finish entering.
    const later = setTimeout(() => void import("./page-curl-gl").then(({ createPageCurl }) => {
      if (cancelled) return;
      stop = createPageCurl(el, box, (on) => host.toggleAttribute("data-fold", on)) ?? stop;
    }, () => {}), 500);
    return () => {
      cancelled = true;
      clearTimeout(later);
      stop();
      host.removeAttribute("data-fold");
    };
  }, [folds]);

  return (
    <div ref={frame} className="rf-reader" data-phone={phone ? "" : undefined} data-active={active ? "" : undefined}>
      <div
        ref={scroller}
        role="region"
        aria-label={label}
        tabIndex={0}
        data-lenis-prevent={active ? "" : undefined}
        className="rf-reader-scroll"
        onClick={(e) => e.currentTarget.focus({ preventScroll: true })}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        onKeyDown={(e) => e.key === "Escape" && e.currentTarget.blur()}
      >
        <div className="rf-reader-page">
          {strips.map((s, i) => <img key={s.src} src={s.src} width={s.width} height={s.height} alt={i ? "" : label} loading="lazy" decoding="async" draggable={false} />)}
        </div>
      </div>
      <canvas ref={canvas} aria-hidden="true" className="rf-reader-fold" />
      <span aria-hidden="true" className="rf-reader-hint">{start}</span>
    </div>
  );
}
