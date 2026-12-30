# Refracta

Point Claude at a website or app and get a plan to turn it into a modern glass layout, or create a new one from nothing. Refracta is a design system of glass, motion and light for the web, packaged as ten skills for Claude Code and a kit of working code. It covers glass, glassmorphism and liquid glass, and every effect has a finished version for browsers that cannot run it.

It works in four steps: **look** at what exists, **propose** a direction and a plan zone by zone, **build** after you approve, and **check** the result against the start.

It is a starting point, not a cage. You can take the recommendations as they are, or decide what to keep, adjust or replace in every area. The decisions stay in `refracta.project.md`.

## Install in Claude Code

```sh
claude plugin marketplace add DevJr-Ross/refracta
claude plugin install refracta@refracta
```

Then open a project and write:

> Use Refracta to turn this app into a modern glass layout.

> Use Refracta to create a landing page for my studio.

or call `/refracta:refracta-start`. From a local copy, give the folder instead: `claude plugin marketplace add "path/to/refracta"`. To try it in one session without installing: `claude --plugin-dir "path/to/refracta/plugins/refracta"`.

## Use the code without Claude

`git clone https://github.com/DevJr-Ross/refracta`, then, from your project:

```sh
node "path/to/refracta/plugins/refracta/scripts/add.mjs"                       # list the pieces
node "path/to/refracta/plugins/refracta/scripts/add.mjs" glass nav --to refracta
```

It copies only what those pieces need and prints what to install. The files are then yours. Import `refracta/styles/refracta.css` once and mount `<GraphicsProvider />`. For WebGPU pieces, follow [setup](plugins/refracta/skills/refracta-engine/references/setup.md).

For glass in plain HTML, take `styles/tokens.css`, `styles/base.css` and `glass/glass.css`, and write `<div class="rf-glass">`.

## See it working

```sh
cd demo
npm install
npm run dev        # http://localhost:3200
```

Add `?gpu=a`, `b` or `c` to see each graphics level.

```sh
npm run build
npx playwright install
npm test           # Chromium, Firefox, WebKit
GPU=1 npm test -- --project=gpu --workers=1   # needs Chrome and a graphics card
```

In PowerShell, set the variable first with `$env:GPU = 1`.

## The skills

| Skill | For |
|---|---|
| `refracta-start` | Analyses what exists, proposes the direction and the plan, records the decisions |
| `refracta-foundations` | Colour, type, space, contrast |
| `refracta-glass` | Glass, glassmorphism, liquid glass |
| `refracta-ui` | Navigation, buttons, dialogs, notices, forms, quotes |
| `refracta-motion` | Springs, gestures, scroll, objects that fold and turn |
| `refracta-transitions` | Between sections, pages, filters and states |
| `refracta-effects` | Venom button, melting rows, globe, film, bars, wave, curl, trail |
| `refracta-engine` | WebGPU, fallbacks, quality levels |
| `refracta-verify` | Accessibility, browsers, performance |
| `refracta-tools` | Every external tool, with links and licences |

## What is where

```
plugins/refracta/
  skills/          the ten skills
  design-system/   one document per area
  kit/             tokens, components, shaders
  scripts/add.mjs  copies pieces into a project
  templates/       the project decision file
demo/              every piece on one page, with tests
examples/          a decision file already filled in
```

To change values, start with [`tokens.css`](plugins/refracta/kit/styles/tokens.css): shaders read it too.

## Other agents

The skills are plain Markdown. Where they say `${CLAUDE_PLUGIN_ROOT}`, read `plugins/refracta`.

## Licence

[MIT](LICENSE), © 2026 Rosaltino Sampaio (DevJr Ross). Use it, change it, sell what you build with it; keep the notice. Libraries and fonts have their own licences, listed in [tools](plugins/refracta/skills/refracta-tools/references/tools.md).
