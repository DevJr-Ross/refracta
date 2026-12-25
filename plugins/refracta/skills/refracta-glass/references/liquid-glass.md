# Liquid glass

## One pane

`<Glass>` uses `material="liquid"` by default. At level A in Chromium it adds an SVG displacement map to the backdrop, neutral in the centre and bending only the edge. Safari and Firefox do not apply SVG filters to a backdrop reliably, so they get normal glass. Do not detect this with `CSS.supports`: it answers yes and shows nothing.

- Strength is the `scale` of `feDisplacementMap` in `glass.tsx` (-44). The width of the bend is `edge` (18 px).
- The map is rebuilt when the size changes, so avoid animating width and height. Animate `transform`.
- It needs `<GraphicsProvider />` to know the level.

## A group that melts

```tsx
import { LiquidGlass } from "@/refracta/glass/liquid-glass";

<LiquidGlass>
  <article>…</article>
  <article>…</article>
</LiquidGlass>
```

Cards are HTML; one canvas under them draws every pane as a single surface (`liquid.wgsl`). Two panes join when close, and faster cards melt more. For filtering and dragging, which is where melting is seen, use `FilterGrid` from `refracta-transitions`.

- Up to 12 cards visible at once. To raise it change `MAX` in both `liquid-gpu.ts` and `liquid.wgsl`; the cost per pixel grows with the number.
- The background is drawn by the shader from `--rf-night`, `--rf-accent` and `--rf-glow`. It is not the page: this glass does not refract your HTML.
- The corner radius is read from the first card.
- `melt` per card grows with speed (0.07 px per px/s) up to 70, and is 44 while held.
- Setup of the shader loader: `refracta-engine`.

## Why not a library that photographs the page

Libraries that copy the page into a canvas show an old picture as soon as something moves. Here the glass either refracts the live backdrop or draws its own background.
