# Composition

How a whole screen becomes glass and stays usable. The other documents describe one piece; this one says where each goes.

## Four layers, from back to front

1. **Light.** Glass shows only what is behind it. Over a flat colour, build the background first: two or three large, soft patches of the project's lights. In CSS: `class="rf-scene"`.
2. **Content.** Text to read, tables, charts and long lists sit on the background or on a quiet, nearly opaque surface.
3. **Glass.** What floats over the rest: navigation, controls, a summary, a dialog.
4. **One accent.** The main action. It is solid, so it is found at once.

## Which zone gets what

| Zone | Material | Why |
|---|---|---|
| Navigation, toolbar | Glass | Content passes behind it |
| Hero or key number | Glassmorphism, or liquid glass if it is the protagonist | Few words over light you control |
| Small cards in a group | Glassmorphism, blur only if there is detail behind | Rim and tint give the look at low cost |
| Table, long text, chart | Nearly opaque surface, no blur | Precision comes first |
| Form fields | Solid, with an outline of 3:1 | People must find where to type |
| Dialog, menu | Glass with a strong tint | It floats, and the page stays felt behind it |
| Main button | Solid accent | One per view |

About a third of a screen as glass is plenty. More than four blurred panes in view are slow, and nothing stands out.

## Layout

- Put first what people come for. Give it more space, not only more shine.
- Vary the size of cards by importance. Four equal boxes say that nothing matters more.
- Group with space before adding a box.
- On phones the order changes, not only the width: main action within reach of the thumb, tables as cards, dialogs from the bottom edge.
- Inner corners are smaller than outer ones by roughly the padding.

## Signs that it went wrong

Glass on glass, everything floating, text over the brightest patch, a purple gradient that has nothing to do with the brand, or a page that looks better in a picture than in use.
