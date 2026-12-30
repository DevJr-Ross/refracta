# Refracta

Analyses an existing interface and turns it into a modern glass layout, or creates one from nothing. A design system of glass, motion and light: ten skills, one file of tokens, React components and WebGPU effects, each with a fallback for browsers that cannot run it.

Install:

```
claude plugin marketplace add DevJr-Ross/refracta
claude plugin install refracta@refracta
```

Start with `/refracta:refracta-start`, or ask Claude to "use Refracta". It looks at what exists, proposes a direction and a plan zone by zone, saves what you approve in `refracta.project.md`, and the other skills follow that file.

- `skills/`: start, foundations, glass, UI, motion, transitions, effects, engine, verify and tools
- `design-system/`: one document per area
- `kit/`: the code, copied into projects by `scripts/add.mjs`

It needs Node.js 22 or later to copy the code. It makes no network requests and collects nothing. MIT, © 2026 Rosaltino Sampaio (DevJr Ross). Libraries keep their own licences, listed in the `refracta-tools` skill.
