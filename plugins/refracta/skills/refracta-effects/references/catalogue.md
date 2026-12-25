# Catalogue

## VenomLink

```tsx
<VenomLink href="#work">See the work</VenomLink>
<VenomLink href="/contact" light onClick={…}>Write to us</VenomLink>
```

`light` for dark sections. A liquid layer stretches to the mouse, sticks when it rests near, and snaps. Tune at the top of the file: `REACH` 170, `NEAR` 30, `LIMIT` 58, `HOLD` 270, `STRANDS` 9. Leave 300 px of free room around it, because the ink is drawn outside the button.

## MarqueeHero

```tsx
<MarqueeHero rows={[["/a.webp", "/b.webp"], ["/c.webp", "/d.webp"], ["/e.webp", "/f.webp"]]} mono intro>
  <h1>…</h1><p>…</p>
</MarqueeHero>
```

Three rows, about five pictures each, 4:3, near 480 x 360. `mono={false}` keeps their colours. Rows can be dragged and keep the speed of the hand. `intro` needs `gsap`; without it the text appears at once. The panel behind the text uses `--rf-paper`, so set that token for a dark hero. Pictures from another domain need CORS.

## GlobeExplorer

```tsx
<GlobeExplorer groups={groups} chosen={chosen} idle={open} onChoose={setChosen} onArrive={() => setOpen(true)} fallback={<Shelf slides={slides} />} />
```

Up to 60 screens in groups of `slides` (`id`, `name`, `src`, `width`, `height`). Give small pictures, about 384 px: each one is a request. Setting `chosen` dives; `onArrive` is the moment to open HTML over it; set `idle` while it is open. Keep buttons for the same groups beside it. `NEAR` and `FAR` in `globe.ts` set the camera.

## HoloCards

```tsx
<HoloCards>
  <div><h3>Certificate</h3><p>2026</p></div>
</HoloCards>
```

One card per child, up to 12. Text goes at the bottom. Tilt is limited to 8 degrees (`LIMIT` in `tilt.ts`). In `foil.wgsl`, `petals` changes the engraving, `quiet` the dark area under the text.

## LightBars

`<LightBars />`, usually in the footer. Height comes from CSS (24 rem). `pyramid` in `bars.ts` sets the profile, the `0.52 * 0.22` factor in `bars.wgsl` the grain.

## Send wave

Built into `MessageForm`; `tint` from 0 to 1 mixes in your accent. On its own: `createSendWave(panel, { tint })`, then `hold()`, and `release()` or `back()`. The panel needs one `[data-knob]` button and simple contents, because it is redrawn in a canvas: backgrounds, text, fields and SVG strokes. No pictures.

## PageReader

```tsx
<PageReader label="Home page of Atlas" strips={[{ src: "/long-0.webp", width: 1440, height: 3600 }]} phone={false} />
```

Cut captures into strips below about 4000 px. The page scrolls past until someone taps or focuses the reader.

## AsciiTrail

`<AsciiTrail color={[34, 160, 72]} avoid=".my-widget" />`, once per page. Only with a mouse, only over empty paper.

## Costs

Three things are expensive: several visible canvases (the arbiter prevents it), large pictures sent to the GPU, and shader compilation during scroll. `warm` on the provider fetches modules while the page is idle:

```tsx
const warm = [() => import("@/refracta/glass/liquid-gpu"), () => import("@/refracta/effects/foil-gpu")];
<GraphicsProvider warm={warm} />
```
