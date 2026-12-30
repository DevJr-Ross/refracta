# Glass

```tsx
import { Glass } from "@/refracta/glass/glass";

<Glass material="glass" tone="light" style={{ borderRadius: "1.25rem" }}>…</Glass>
```

In plain HTML:

```html
<link rel="stylesheet" href="refracta/styles/refracta.css">
<div class="rf-glass" data-tone="dark">…</div>
```

- `tone="light"` carries ink text, `tone="dark"` carries paper text. Choose by the text you need, not by the background.
- Tune with `--rf-glass-blur`, `--rf-glass-saturate`, `--rf-glass-tint-light`, `--rf-glass-tint-dark`, `--rf-glass-edge-light`, `--rf-glass-edge-dark`. Set them on one element to change only that one.
- Clearer glass means less tint, and less contrast. Over an opposite background, black text falls under 4.5:1 below 0.46 white, and white text below 0.54 black.
- Do not use `.rf-muted` on glass over content you do not control: it needs about 0.88 white or 0.8 black. Use `--rf-gray-900` on light glass and `--rf-gray-200` on dark glass.
- The default radius is a pill. Set `borderRadius` for panels.
- An ancestor with `overflow: hidden` and its own `filter`, `opacity` or `mask` can cut the backdrop. If the blur disappears, look there first.
