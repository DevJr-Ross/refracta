# Refracta

A design system of glass, motion and light for the web, packaged as ten skills for Claude Code and a kit of working code. It covers glass, glassmorphism and liquid glass, and every effect has a finished version for browsers that cannot run it.

It is a starting point, not a cage. At the beginning of each project Claude asks what to keep, adjust or replace in every area, writes the answers in `refracta.project.md`, and follows them.

## Install in Claude Code

```sh
claude plugin marketplace add DevJr-Ross/refracta
claude plugin install refracta@refracta
```

Then open a project and write:

> Use Refracta to start this project.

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
| `refracta-start` | Questions, scope and decisions at the start of a project |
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
