---
name: refracta-motion
description: Springs, gestures, scroll-driven objects and animated text in the Refracta design system - folding phone, laptop, ring, shelf, orbit, isometric stack, line-by-line text. Use when adding or reviewing animation, drag, inertia, scroll-pinned sections, 3D CSS objects or reduced motion in a project that uses Refracta.
---

# Refracta motion

Read `refracta.project.md` first. If it is missing, use `refracta-start`. Spec: `${CLAUDE_PLUGIN_ROOT}/design-system/motion.md`.

## Pieces

| To show | Use | Notes |
|---|---|---|
| A person or a story | `FoldingPhone` | Pins one and a half screens. Slots: `cover`, `lock`, `photo`, children |
| A way to get in touch | `SlideToAnswer` | Opens by gesture or press. Repeat the links outside it |
| A site or an app | `Laptop` | Pinned, lid follows scroll |
| Sites in cards | `MiniLaptop` | `open` one at a time |
| Screens of one work | `Ring` (wide), `Shelf` (narrow) | Same `slides` for both |
| Skills or topics | `Orbit` | Always with the same words as a list beside it |
| Steps or a career | `IsoStack` | A timeline on phones and without motion. Pins several screens |
| Titles and paragraphs | `data-reveal` with one `<ScrollText />` | Needs `gsap` |

Copy with `node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs" phone laptop …`. Sections holding objects in perspective need `overflow-x: clip`.

## Making a new one

1. Write the finished state in HTML and CSS, open and still. That is the default.
2. Reduce the movement to one number, exposed as a CSS variable: `transform: rotateX(calc((1 - var(--v)) * 90deg))`.
3. Drive it with `spring()` in a `requestAnimationFrame` loop that ends at rest:

```ts
const tick = (now: number) => {
  Object.assign(m, spring(m.value, m.speed, goal(), last ? (now - last) / 1000 : 1 / 60));
  last = now;
  const done = Math.abs(goal() - m.value) < 0.001 && Math.abs(m.speed) < 0.005;
  el.style.setProperty("--v", m.value.toFixed(4));
  frame = done ? 0 : requestAnimationFrame(tick);
  if (done) last = 0;
};
```

4. While a finger holds it, write the value directly and measure speed. On release, choose the target with `project(value, speed)`.
5. Read `useGraphics()`. If `paused` or `reducedMotion`, set the final value and skip the loop.
6. Let CSS decide on pinning with `position: sticky` under `@media (prefers-reduced-motion: no-preference) and (scripting: enabled)`, and let the script ask `getComputedStyle` whether it is pinned.

## Feel

Calmer: stiffness 120 to 160. Livelier: 260 to 320. Change `STIFFNESS` in `spring.ts` and `--rf-spring` together. Bounce is a project decision: it needs damping below `2 * Math.sqrt(k)`.

Animate `transform` and `opacity`. Set `will-change` only while something moves.
