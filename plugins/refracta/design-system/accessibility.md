# Accessibility

The target is WCAG 2.2 AA in every level and state.

- **Contrast**: 4.5:1 for text, measured pixel by pixel with the text over its real background, in motion. 3:1 for controls and focus.
- **Focus**: two rings, visible on paper, night and glass. Never removed without a replacement.
- **Keyboard**: everything that can be dragged can also be done with a button or arrows, and the result is announced.
- **Motion**: `prefers-reduced-motion` and a visible pause button do the same thing. The choice is remembered.
- **Transparency**: `prefers-reduced-transparency` and `prefers-contrast` get solid surfaces.
- **Without JavaScript**: the text can be read, links work, objects are open.
- **Screen readers**: canvases, orbit and globe are hidden, so the same content must exist beside them as text.
- **Targets**: 44 px for touch.

`demo/tests` holds automatic checks for most of these. They do not replace trying the page with a keyboard and a screen reader.
