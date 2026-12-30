---
name: refracta-foundations
description: Colour, typography, spacing, shape and contrast in the Refracta design system. Use when setting up or changing tokens, palettes, fonts, dark sections, focus rings or base page structure in a project that uses Refracta.
---

# Refracta foundations

Read `refracta.project.md` first. If it is missing, use `refracta-start`.

Specs: `${CLAUDE_PLUGIN_ROOT}/design-system/color.md` and `type-and-space.md`.

## Set up

1. `node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs" base --to refracta`
2. Import `refracta/styles/refracta.css` once. With Tailwind 4, import it after `tailwindcss`, followed by `styles/tailwind.css` for utilities such as `bg-paper`, `text-title` and `p-gutter`.
3. Put project values in the project's own stylesheet, after the import, instead of editing `tokens.css`. That keeps updates easy:

```css
:root {
  --rf-accent: #0a7d5a;
  --rf-glow: #ffd27a;
  --rf-shine: #fff7e8;
  --rf-font-sans: var(--font-brand), system-ui, sans-serif;
}
```

4. Add `rf-page` to `<body>`. Wrap dark areas in `rf-dark`.
5. Load the fonts. The tokens only name them.

Tokens cascade: set them on one section to give only that section another light. Shaders read them where their canvas sits.

## In an existing project

Map the project's own variables to the `--rf-*` tokens instead of renaming them. Do not add a second set of colours or fonts next to the one that is there.

## Build the page in plain HTML first

Headings, text, links and pictures, in order, with real content. It must read well with JavaScript off. Only then move to glass and motion.

## Check

- Accent on paper and on night: 3:1 for focus and controls, 4.5:1 if used for text.
- `glow` and `shine` never carry text on paper.
- Muted text at 4.5:1 on paper and on night. On glass it can fail: use `gray-900` or `gray-200` there.
- Pages at 360, 768, 1280 and 1920 px without sideways scroll.
