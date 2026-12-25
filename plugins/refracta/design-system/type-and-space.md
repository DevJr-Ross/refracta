# Type, space and shape

## Type

| Token | Value | Use |
|---|---|---|
| `--rf-font-sans` | Bricolage Grotesque | Titles and text |
| `--rf-font-mono` | JetBrains Mono | Small labels, words in orbit, codes |
| `--rf-text-hero` | 2.75 to 8 rem | One per site. Line height 0.98, tracking -0.035em |
| `--rf-text-title` | 2 to 4.25 rem | Section titles. Line height 1.04, tracking -0.025em |
| `--rf-text-lead` | 1.25 to 1.75 rem | First paragraph, large list items |

The tokens name the fonts; the project loads them. In Next.js use `next/font` and point the token at its variable. Both defaults are under the SIL Open Font License.
Titles use weight 600 and `text-wrap: balance`. Labels are small and rare: a label above every title is noise. Check accents in the languages of the project before choosing a font.

## Space

| Token | Value |
|---|---|
| `--rf-gutter` | 1.25 to 6 rem, side margin of every section |
| `--rf-section` | 5.5 to 12 rem, above and below a section |
| `--rf-target` | 2.75 rem, smallest side of anything you press |

White space does the framing. Prefer more of it to a box or a line.

## Shape

Pills (`999px`) for anything pressed. `--rf-radius-card` (1.75 rem) for cards and `--rf-radius-photo` (1 rem) for what sits inside them: the inner radius is smaller than the outer one by roughly the padding.

## Pictures

`.rf-photo` rests in grey and gains colour on hover, on focus and always on touch screens. Remove the class for colour everywhere.
