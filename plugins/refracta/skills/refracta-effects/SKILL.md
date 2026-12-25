---
name: refracta-effects
description: Refracta signature effects - liquid Venom button, melting picture rows, globe of screens, holographic cards, bars of light, send wave, page curl reader and ASCII trail. Use when adding, tuning, recolouring or replacing a visual effect or shader in a project that uses Refracta, or when choosing which section gets one.
---

# Refracta effects

Read `refracta.project.md` first. If it is missing, use `refracta-start`. Spec: `${CLAUDE_PLUGIN_ROOT}/design-system/effects.md`. Props, tuning points and costs: [references/catalogue.md](references/catalogue.md).

## Choose

One protagonist per section. Before adding one, answer: what does it say about the content? If the answer is "it looks good", leave the section quiet.

Then check what the audience can see. The globe, film, bars and liquid cards need WebGPU. Look at the fallback first: if it is not good enough alone, the effect is not ready.

## Add

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs" marquee holo bars --to refracta`
2. Set up the shader loader once, following `refracta-engine`.
3. Mount `<GraphicsProvider />` near the root, with `warm` for the heavy modules.
4. Build the section at level C (`?gpu=c`), then B, then A.

## Make your own

Implement `Renderer` (`resize`, `draw`, `dispose`, `lost`) and hand it to `Stage` with a poster:

```tsx
const load = () => import("./my-gpu"); // exports create(canvas): Promise<Renderer>
<Stage a={load} poster={<div className="my-still-version" />} />
```

`Stage` handles size, resolution, pausing, turns and failure. Take colours from `palette(canvas)`, never from constants. Load everything through dynamic imports. Write your own shader or use one whose licence allows it, and credit it.
