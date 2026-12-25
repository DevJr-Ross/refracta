# Glassmorphism

Nearly clear cards with a bright rim. The effect comes from the background: without light or colour behind it, there is nothing to see.

```tsx
<div style={{ background: "radial-gradient(circle at 30% 20%, var(--rf-accent), transparent 60%), var(--rf-night)" }}>
  <Glass material="frost" tone="dark">…</Glass>
</div>
```

- Build the background first: two or three large, soft patches of the project's lights over `--rf-night`.
- `tone="dark"` is the main form: 7 % white, 18 px of blur, paper text. `tone="light"` is a whiter veil for light pictures, with ink text.
- Tune with `--rf-frost-tint`, `--rf-frost-blur` and `--rf-frost-tint-light`.
- **Contrast is not guaranteed.** Keep the background dark enough behind text, or raise the tint. Measure at the brightest patch.
- The rim matters more than the blur: one bright pixel on top, a faint ring around.
- For many cards over a soft glow, use `LiquidGlass`: its CSS fallback is this look without `backdrop-filter`, which costs a lot and shows nothing over soft light.
