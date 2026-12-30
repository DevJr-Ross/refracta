---
name: refracta-glass
description: Glass, glassmorphism and liquid glass surfaces for the web, in CSS, SVG refraction and WebGPU, with fallbacks. Use when building or reviewing translucent panels, frosted cards, glass navigation or buttons, refraction at the edge, or cards that melt together, and when glass text is hard to read or slow to scroll.
---

# Refracta glass

Read `refracta.project.md` first. If it is missing, use `refracta-start`. Spec: `${CLAUDE_PLUGIN_ROOT}/design-system/glass.md`.

## Choose

- A control or navigation over changing content: **glass**. Read [references/glass.md](references/glass.md).
- A card over a dark, colourful or luminous background: **glassmorphism**. Read [references/glassmorphism.md](references/glassmorphism.md).
- One pane whose edge bends the page, or a group of cards that melt: **liquid glass**. Read [references/liquid-glass.md](references/liquid-glass.md).
- Nothing behind it but a flat colour: give it light first with `rf-scene` on the page, or use a solid. Glass over a flat colour is a grey box.

For a whole screen, read `${CLAUDE_PLUGIN_ROOT}/design-system/composition.md` first: it says which zones get glass and which stay solid.

Plain HTML and CSS projects use `glass/glass.css` with `styles/tokens.css` and the class `rf-glass`. No JavaScript is needed for glass and glassmorphism.

## Always

1. Start from the solid and make it readable. Blur and refraction are improvements.
2. Measure contrast with the text over the worst background it can meet, while it moves.
3. No glass inside glass.
4. Respect `prefers-reduced-transparency` and `prefers-contrast`. The CSS already does.
5. Glass on screen at load: pass `waiting` until the first gesture.

## If it is slow

Count the panes with `backdrop-filter` on screen; more than three or four over scrolling content is the usual cause. Drop blur where the background is flat, shrink the pane, then lower `--rf-glass-blur`.
