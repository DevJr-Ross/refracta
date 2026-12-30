# Colour

| Token | Default | Use |
|---|---|---|
| `--rf-paper` | `#ffffff` | Light surface, text on dark |
| `--rf-ink` | `#000000` | Text, solid buttons |
| `--rf-gray-100` to `--rf-gray-900` | five neutrals | Hierarchy, lines, quiet surfaces |
| `--rf-night` | `#000000` | Dark sections and the background of canvases |
| `--rf-accent` | `#2345e0` | Focus, active state, progress, and the main light |
| `--rf-glow` | `#ff9dc5` | Second light: reflections, film, bars |
| `--rf-shine` | `#fbf0ee` | Highlight: rims and the brightest end |

## Rules

- `accent`, `glow` and `shine` are **light**. The shaders read them from CSS when an effect starts, so changing the token recolours the liquid glass, globe background, film, rows and bars.
- `glow` (1.9:1) and `shine` (1.1:1) cannot carry text or controls on paper.
- The default accent has 7.0:1 on white but only 2.999:1 on black, under the 3:1 a focus ring needs. That is why focus uses two rings, paper inside and accent outside. Keep both rings unless your accent passes 3:1 on every surface.
- Grey text: `gray-600` on paper, `gray-400` on night. Use the `.rf-muted` class and it switches by itself inside `.rf-dark`. These greys are for solid surfaces: for glass, see [glass](glass.md).

## Changing the palette

Choose the three lights in order: accent (needs contrast), glow (a lighter neighbour or opposite), shine (almost white, tinted towards glow). Check accent on paper and night, then look at `LightBars`: it shows the whole ramp from night to shine.
Two places keep their own colours on purpose: the send wave (set `tint={1}` on `MessageForm` to use your accent) and the ASCII trail (`color` prop).
