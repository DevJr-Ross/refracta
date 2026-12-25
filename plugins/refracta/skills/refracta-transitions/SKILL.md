---
name: refracta-transitions
description: Transitions between sections, pages, filters and states in the Refracta design system - rising panel, View Transitions, FLIP grids with drag and filter, section navigation. Use when moving from one section, page, filter, order or state to another, or when Back, anchors or reload land in the wrong place.
---

# Refracta transitions

Read `refracta.project.md` first. If it is missing, use `refracta-start`. Spec: `${CLAUDE_PLUGIN_ROOT}/design-system/transitions.md`.

## Section to section

```tsx
<section id="work" style={{ overflowX: "clip" }}>
  <RisingPanel><h2>Work</h2></RisingPanel>
  …the rest of the dark section
</section>
```

Use it once, to enter a dark area.

## Page to page

Import `transitions/view-transitions.css` on both pages and name the picture that travels:

```tsx
<img style={{ viewTransitionName: "work-atlas" }} … />   // on the card, only when chosen
<Laptop name="work-atlas" … />                            // on the next page
```

It works between full page loads. Two elements with the same name on one page cancel the transition, so give the name only to the chosen card.

## Filter and reorder

```tsx
<FilterGrid items={works} filters={[{ id: "design", name: "Design" }]}>
  {(work, { active }) => <Card work={work} open={active} />}
</FilterGrid>
```

Each item needs `id`, `name` and `tags`. The filter lives in the address as `?filter=design`; rename it with `param`, or pass `param={null}`. Dragging, the handle and the arrow keys all give the same result. For another layout, use `createBoard` from `board.ts`: call `remember()` before changing state and `settle()` in a layout effect after it. Cards need `data-card` and, when visible, `data-on`.

## Address and Back

`NavPill` uses `followSections`, which updates the address while scrolling without adding history, and restores the exact point on Back. If you build another navigation, call it yourself.

## Check

- Start a second transition in the middle of the first. Nothing may jump.
- Back, forward, reload in the middle of the page, and a direct link with an anchor.
- Everything again with reduced motion: changes are instant and focus is in the right place.
