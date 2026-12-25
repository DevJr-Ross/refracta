# UI

| Piece | Behaviour that matters |
|---|---|
| `NavPill` | Glass pill with current section, progress and a native popover. Bottom on phones, top from 768 px. Address follows the section without filling the history. |
| `Button` | `solid`, `line`, `paper`, `glass`. A link when it has `href`. Shrinks to 0.97 on press, not on release. |
| `.rf-chip` | Filters, with `aria-pressed`. |
| `Sheet` | Native dialog. Full screen on phones, window on wide ones. Escape, outside click and focus return. |
| `Toast` | Above everything, dialogs included. Stays until closed. |
| `MessageForm` | Validates in place, keeps the text on failure, says "Sent" only when your service accepted it. |
| `Quotes` | Native scroll snap. Changes by itself, stops under the mouse, on focus, off screen and with its button. |

## Rules

- One solid button per view. The `VenomLink` counts as that button.
- Everything pressed is at least 44 px on its smallest side; the pill on wide screens is 36 px because the pointer is precise there.
- Errors sit next to their field, in words. The first one takes the focus.
- A notice about a failure never disappears by itself.
- Text can be translated: every component takes a `text` prop.
