# Glass

One material with three depths. All are built in layers, so each browser stops at the richest one it can show:
**solid** (always readable), then **blur**, then **refraction**, then **liquid** (WebGPU).

| | Glass | Glassmorphism | Liquid glass |
|---|---|---|---|
| Looks like | Tinted, blurred pane | Nearly clear card with a bright rim | Pane whose edge bends what is behind; cards that melt together |
| Use for | Navigation, buttons, controls over moving content | Cards over a dark or luminous background | One navigation, or one group of cards |
| In code | `<Glass material="glass">` or `class="rf-glass"` | `<Glass material="frost" tone="dark">` | `<Glass>` for one pane, `<LiquidGlass>` or `<FilterGrid>` for a group |
| Works in | Every browser with `backdrop-filter`, solid elsewhere | Same | Pane: Chromium at level A. Group: WebGPU. Both fall back to the previous column |
| Cost | Low, except many panes over scrolling content | Low | Medium: one canvas per group |

## Anatomy

1. **Tint**: what makes text readable. 0.72 white or 0.66 black by default.
2. **Blur** 16 px with saturation 1.5. Refracted panes use 9 px, because more blur hides the bend.
3. **Edge**: a one pixel highlight on top and a faint ring all around. This is what reads as glass.
4. **Shadow**: wide and soft. It says how far the pane floats.
5. **Refraction**: a displacement map, neutral in the centre, acting only on the last 18 px.

## Limits worth keeping

- The default tints of glass and liquid glass keep 4.5:1 over any background, from white to black, **for `ink` and `paper` text only**. If you lower them, measure again with the text over your worst background.
- Muted grey does not pass everywhere: in the worst case `gray-600` has 3.0:1 on light glass and `gray-400` has 2.8:1 on dark glass, and less on liquid glass. For secondary text on glass use `gray-900` on light and `gray-200` on dark.
- `frost` is clearer and does **not** promise that. Use it over backgrounds you control.
- Never put glass on glass: blur of blur turns grey. A button inside glass is transparent.
- Do not blur where there is nothing to blur. Over a flat colour use the tint and the edge only.
- `prefers-reduced-transparency` and `prefers-contrast: more` always get the solid.
- `waiting` keeps a pane solid until the first gesture. Use it for glass on screen at load.
