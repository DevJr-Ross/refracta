"use client";

import { useEffect, useRef, useState } from "react";
import type { Slide } from "./ring";
import "./shelf.css";

interface Props {
  readonly slides: readonly Slide[];
  readonly onOpen?: (id: string) => void;
  readonly text?: { readonly open: string; readonly previous: string; readonly next: string };
}
const isPhone = (v: Slide) => v.height > v.width;
const Arrow = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={d} /></svg>;

/** A shelf to swipe with a finger: every screen at the same height, each in its own device. */
export function Shelf({ slides, onOpen, text = { open: "Open", previous: "Previous", next: "Next" } }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const box = track.current!;
    const items = [...box.children];
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setFront(items.indexOf(e.target))), { root: box, rootMargin: "0px -49% 0px -49%" });
    items.forEach((i) => seen.observe(i));
    return () => seen.disconnect();
  }, []);

  function go(by: number) {
    const item = track.current!.children[Math.min(slides.length - 1, Math.max(0, front + by))] as HTMLElement;
    const box = track.current!;
    box.scrollTo({ left: item.offsetLeft - (box.clientWidth - item.offsetWidth) / 2, behavior: document.documentElement.hasAttribute("data-still") ? "instant" : "smooth" });
  }

  return (
    <div className="rf-shelf-frame">
      <ul ref={track} className="rf-shelf">
        {slides.map((v, i) => (
          <li key={v.id} data-phone={isPhone(v) ? "" : undefined}>
            <button type="button" aria-label={`${text.open} ${v.name}`} onClick={() => onOpen?.(v.id)} className="rf-shelf-device">
              {!isPhone(v) && <span aria-hidden="true" className="rf-shelf-bar"><i /><i /><i /></span>}
              <img src={v.src} alt="" width={v.width} height={v.height} loading="lazy" decoding="async" draggable={false} />
            </button>
            <p className="rf-label rf-shelf-name">{v.name}</p>
          </li>
        ))}
      </ul>
      {slides.length > 1 && (
        <div className="rf-shelf-controls">
          <button type="button" aria-label={text.previous} aria-disabled={front === 0} onClick={() => go(-1)} className="rf-step"><Arrow d="M10 3 5 8l5 5" /></button>
          <span aria-hidden="true" className="rf-shelf-dots">{slides.map((v, i) => <i key={v.id} data-on={i === front ? "" : undefined} />)}</span>
          <button type="button" aria-label={text.next} aria-disabled={front === slides.length - 1} onClick={() => go(1)} className="rf-step"><Arrow d="m6 3 5 5-5 5" /></button>
        </div>
      )}
    </div>
  );
}
