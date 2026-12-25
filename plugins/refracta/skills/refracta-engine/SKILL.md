---
name: refracta-engine
description: The graphics engine of Refracta - WebGPU through vgpu, WebGL2 and CSS fallbacks, quality levels, one canvas at a time, frame-rate control, context loss and motion pause. Use when setting up WGSL in a project, when an effect does not appear, is slow, flickers or loses its context, or when writing a new renderer.
---

# Refracta engine

Read `refracta.project.md` first. If it is missing, use `refracta-start`. Spec: `${CLAUDE_PLUGIN_ROOT}/design-system/engine.md`. First installation: [references/setup.md](references/setup.md).

## Contract

- `<GraphicsProvider />` once, near the root. `useGraphics()` gives `level`, `paused` and `reducedMotion`.
- `<Stage a b poster>` draws. `a` is a WebGPU loader, `b` a WebGL2 one; with only `b`, level A uses it as well.
- `sharedGpu()` is the only place that asks for a device.
- `graphics.lower(level)` steps down for the rest of the visit.

For the `vgpu` API, trust the documentation inside the installed package over memory. Its own skill helps: `npx skills add vercel-labs/vgpu`.

## An effect does not appear

1. Read `data-level` on `<html>`. `c` means no GPU, reduced motion, pause or data saver. The pause is remembered in `localStorage` as `refracta-motion`.
2. Read `data-stage` on the element: `poster` (no loader for this level), `released` (far away), `paused` (another canvas has the turn), `active`.
3. `active` without `data-drawn`: it failed or is still compiling. In development the console says why.
4. Is `GraphicsProvider` mounted? Does the container have a height?
5. Level B on a good computer: check `chrome://gpu`. Automated browsers need `--enable-gpu` and often have no WebGPU.

## It is slow

Force `?gpu=b` and `?gpu=c` in development to see who is guilty. Lower `maxDpr` (1.5 is enough for soft light). Skip drawing when nothing changed, as `foil-gpu.ts` does. Upload pictures in small groups with `breathe()`.

## Uniform arrays

Limits such as `MAX` exist twice, in TypeScript and WGSL. Change both.
