# Effects

Each is one protagonist. Choose at most one per section, and few per page.

| Effect | Best for | Needs | Without it |
|---|---|---|---|
| `VenomLink` | The main action, once or twice per site | Mouse, canvas 2D | A normal button |
| `MarqueeHero` | Opening with many pictures | WebGL2, GSAP for the entrance | The same rows, still |
| `GlobeExplorer` | Showing variety: 20 to 60 screens | WebGPU, 1024 px wide | Your `fallback`: `Ring` or `Shelf` |
| `HoloCards` | A few proofs: certificates, awards, tickets | WebGPU | A CSS gradient that also follows the mouse |
| `LightBars` | The end of the page | WebGPU | Nine CSS gradients |
| `LiquidGlass` | One group of up to 12 visible cards | WebGPU | CSS glass |
| Send wave | Confirming that a message was accepted | WebGL2 | The window changes at once |
| `PageReader` | Long page captures | WebGL2 | Edges that fade |
| `AsciiTrail` | A quiet sign of life on empty paper | Mouse | Nothing |

## Rules

- Decorative canvases are `aria-hidden`. Whatever they show exists in HTML beside them.
- `VenomLink` reacts from 170 px, but sticks only within 30 px of the edge.
- `HoloCards` keeps its film quiet in the lowest 190 px of each card. Keep the text there.
- `AsciiTrail` stays off text, controls, pictures and dark areas. Add `data-no-trail` or the `avoid` prop for others.
- Neither the wave nor a tick appears before the service has really accepted the message.
