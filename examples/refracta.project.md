# Refracta project

Status: EXAMPLE. A made-up ceramics studio, to show a finished file.

## Parameters

- What it is: a five-section site for a ceramics studio
- For whom: people who want to book a workshop
- The one thing a visitor should do: choose a date
- Languages: English, with Portuguese in a second stage
- Stack: new project, Next.js 16, Tailwind 4
- Devices and browsers: phones first, recent Safari and Chrome
- Performance limits: main content in 2.5 s on a mid-range phone

## Scope

- In: opening, workshops, gallery, the studio, booking request
- Out: shop, accounts, payment

## Design system

| Area | Keep, adjust or replace | What changes |
|---|---|---|
| Colour | Adjust | `--rf-accent: #0a7d5a`, `--rf-glow: #ffd27a`, `--rf-shine: #fff7e8`. Light surfaces only |
| Type and space | Replace | The studio's own serif for titles; Bricolage Grotesque for text |
| Glass | Adjust | Glass in the navigation only. No liquid group |
| UI | Keep | `NavPill`, `Button`, `MessageForm`, `Sheet` |
| Motion | Adjust | Calmer: stiffness 150. One pinned section at most |
| Transitions | Keep | Gallery to piece, with one travelling picture |
| Effects | Adjust | `MarqueeHero` with `mono={false}`. No Venom, no trail |
| Graphics levels | Adjust | WebGL2 and CSS. No WebGPU, so no shader loader |
| Accessibility | Keep | WCAG 2.2 AA |

## Sections

| # | Section | Surface | Protagonist | Without it |
|---|---|---|---|---|
| 1 | Opening | Light | Rows of pieces that melt at the edges | The same rows, still |
| 2 | Workshops | Light | None: dates in a clear list | |
| 3 | Gallery | Light | `Ring` of pieces | A row to scroll |
| 4 | The studio | Light | None: one large photograph | |
| 5 | Booking | Light | Send wave, `tint={1}` | The window changes at once |

## Accepted risks

- None.

## Facts and content

- Dates and prices: TO CONFIRM with the studio.
- Quotes: none yet, so no quotes section.
