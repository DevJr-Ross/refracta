---
name: refracta-verify
description: Check a Refracta page before calling it done - contrast over moving glass, keyboard, reduced motion, no JavaScript, graphics levels, browsers, widths, links and performance. Use after each section is built, before publishing, and when asked to review quality, accessibility or speed.
---

# Refracta verify

Read `refracta.project.md` for the targets. Specs: `${CLAUDE_PLUGIN_ROOT}/design-system/accessibility.md` and `engine.md`. Working tests to copy: `demo/tests` in the Refracta repository, with Playwright and axe.

## The matrix

| What | Values |
|---|---|
| Widths | 360, 768, 1280, 1920 px, and one short window (1280 x 600) |
| Levels | `?gpu=c`, then `b`, then `a` on a real graphics card |
| Browsers | Chrome, Safari, Firefox. Playwright's WebKit is close to Safari, not equal: try a real iPhone or Mac before publishing |
| Preferences | Reduced motion, pause button, reduced transparency, more contrast |
| Input | Mouse, touch, keyboard only |
| Scripts | JavaScript off |

## An interface that was transformed

Compare with the "before" in `refracta.project.md`: take the same pictures at the same widths, repeat the same checks, and go through the list of things that had to keep working. If a task takes more steps than before, the new look is not finished.

## Contrast over glass

Tools that read CSS cannot see through glass. Measure pixels: hide the text fill, take a screenshot of its box, compare the text colour with the worst pixel. `demo/tests/contrast.ts` does it. Repeat at several scroll positions, because the background moves.

## Automatic checks

- axe with the WCAG 2.2 AA tags, without violations
- No sideways scroll and no console errors at each width
- With JavaScript off, every text can be read
- One active canvas at a time: `[data-stage=active]` counts one
- Links with anchors, reload in the middle, Back and forward

When testing reload, do not emulate reduced motion in Playwright: it drops the emulation during navigation and pinned sections change height.

## Performance

Goals to start from: main content in 2.5 s and response within 200 ms on a mid-range phone, layout shift up to 0.05, first JavaScript up to 200 KB compressed with effects loaded apart. Measure at least three times, use the middle value, and compare with an empty page on the same computer to know its noise. For Lighthouse on a computer with a graphics card, `--disable-gpu` gives steadier numbers.

## By hand

Interrupt everything half way. Drag and let go fast, then slow. Scroll quickly past each effect. Then ask: is there one protagonist in each section?

## Report

Say what was tested, on what, with which numbers, and what was not. A check that was skipped is written as skipped.
