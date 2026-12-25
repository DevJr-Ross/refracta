# Motion

## One spring

`spring(value, speed, target, dt)` moves everything. It is critically damped, so it never bounces, and it starts from the value on screen with its current speed, so it can be redirected at any instant. Stiffness is 210 by default. For CSS, `--rf-spring` is the same curve as `linear()`.

| Token | Value | Use |
|---|---|---|
| `--rf-press` | 120 ms | Answer to a press |
| `--rf-quick` | 250 ms | Colour, opacity |
| `--rf-settle` | 360 ms | Panels |
| `--rf-travel` | 420 ms | Page to page |

## One value

An object that opens has a single number from 0 to 1. Scroll, drag and button all write to that number, and CSS draws it. The visitor's choice wins until scroll reaches the same state.

## Gestures

- A gesture starts after 8 px and only if clearly horizontal; vertical movement is always the page.
- On release, look at where the hand was going (`project`), not only at where it stopped. A pause longer than 80 ms before release means no push.
- Touch dragging of cards needs a long press (350 ms) or the handle.

## Scroll

- At most two sections pinned to scroll per page, and each can be skipped from the navigation.
- CSS decides whether a section is pinned; the script only follows. Nothing jumps when JavaScript arrives.
- Rest at both ends: closed for the first 12 % and open for the last third, so there is time to look.
- Smooth scroll (Lenis) only with a mouse. Keyboard, find in page and Back stay with the browser.
- Text revealed by scroll uses GSAP, loaded at the first gesture. It never hides what is already on screen. Do not reveal the main title: it delays the first paint.

## Stopping

Every loop ends when it reaches rest, leaves the screen, or the tab is hidden. `html[data-still]` marks reduced motion or the pause button: objects are open, rows are plain, text is there.
