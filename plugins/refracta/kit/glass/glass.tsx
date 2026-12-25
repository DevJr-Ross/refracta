"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { requestWhenNear, useGraphics } from "../engine/provider";

interface Props {
  /**
   * glass: tinted and blurred, for controls. frost: glassmorphism, nearly clear, for cards over light or colour.
   * liquid: glass whose edge bends what is behind it. Each one falls back to the one before, then to a solid.
   */
  readonly material?: "glass" | "frost" | "liquid";
  readonly tone?: "light" | "dark";
  /** Waits for the first gesture: until then an almost opaque background, free at load. */
  readonly waiting?: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly children: ReactNode;
}

/** Only Chromium applies SVG filters to a backdrop reliably, and CSS.supports cannot tell. */
const refracts = () => {
  const { userAgentData } = navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } };
  return Boolean(userAgentData?.brands.some((b) => b.brand === "Chromium"));
};

/** Displacement map: neutral in the centre, bending light only at the edge. */
function displacementMap(w: number, h: number, radius: number) {
  const edge = Math.min(18, h / 3);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x"><stop stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#00f"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="${edge / 2.5}"/></filter></defs><rect width="100%" height="100%" fill="url(#x)"/><rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${Math.max(0, radius - edge)}" fill="#800080" filter="url(#s)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function Glass({ material = "liquid", tone = "light", waiting = false, className = "", style, children }: Props) {
  const { level } = useGraphics();
  const root = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [map, setMap] = useState<{ w: number; h: number; href: string }>();

  useEffect(() => (!waiting && root.current ? requestWhenNear(root.current) : undefined), [waiting]);

  useEffect(() => {
    const el = root.current;
    if (!el || material !== "liquid" || waiting || level !== "a" || !refracts()) return;
    const observer = new ResizeObserver(() => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w && h) setMap({ w, h, href: displacementMap(w, h, parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) });
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      setMap(undefined);
    };
  }, [level, material, waiting]);

  return (
    <div
      ref={root}
      data-material={material}
      data-tone={tone}
      data-waiting={waiting ? "" : undefined}
      data-refraction={map ? "" : undefined}
      className={`rf-glass ${className}`}
      style={map ? ({ ...style, "--rf-glass-refraction": `url(#${id})` } as CSSProperties) : style}
    >
      {map && (
        <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
          <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map.href} x="0" y="0" width={map.w} height={map.h} result="map" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale="-44" xChannelSelector="R" yChannelSelector="B" />
          </filter>
        </svg>
      )}
      {children}
    </div>
  );
}
