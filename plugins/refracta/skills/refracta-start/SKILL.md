---
name: refracta-start
description: Turn an existing website or app into a modern glass layout, or create a new one from nothing, with the Refracta design system. Analyses the current interface, proposes a visual direction and a plan zone by zone, and records the decisions in refracta.project.md before anything is built. Use when the user asks to redesign, modernise or restyle an interface, wants a glass, glassmorphism or liquid glass look for a site or app, starts a new site, says "use Refracta", wants to change those decisions, or when refracta.project.md is missing.
---

# Refracta: from any interface to modern glass

Look, propose, build, check. Nothing is built until the developer approved a `refracta.project.md`. The other Refracta skills read that file and follow it over their own defaults.

If the file already exists, read it, ask only what has changed, and update it. If the task is one small piece, such as a glass button in a project without that file, skip the plan: agree on it in a sentence and use the matching skill.

## 1. Look

- **There is an interface:** follow [references/existing.md](references/existing.md). Give a short summary of what works, what does not and what must keep working.
- **There is nothing yet:** read the brief and brand files. Find out what it is, who it is for, and the one thing a visitor should do.

Never ask something the files answer. Say what you found and move on.

## 2. Propose

Read `${CLAUDE_PLUGIN_ROOT}/design-system/composition.md`, then show:

1. **The direction** in one sentence: the mood, where the light comes from, and the protagonist. Take the lights from the brand. If there is no brand, suggest a palette that fits the subject, not the default blue and pink.
2. **The plan**, a table with one row per zone: today, new, material, why. Say what stays solid. Include the problems found in step 1: they are repaired by the new layout, not as separate work.
3. **The order**, in stages that each leave the project working.

Recommend; do not hand over a questionnaire. Ask only what changes the plan and cannot be found, at most three questions, each with your recommendation. "Go ahead" is a complete answer.

**If the developer wants to decide more,** go through the areas and ask *keep, adjust or replace*. The defaults are in `${CLAUDE_PLUGIN_ROOT}/design-system/`.

| Area | What to ask |
|---|---|
| Colour | Which is the accent, and which are the two lights? Light, dark or both? |
| Type and space | Fonts and licences? Denser or airier? |
| Glass | Glass, glassmorphism, liquid glass, or a mix? Where? How clear? |
| UI | Which pieces are needed? Another shape than pills? |
| Motion | Calm, as is, or livelier? Is scroll pinning welcome? |
| Transitions | Between sections, pages, filters: which matter? |
| Effects | Which protagonists, in which sections? None is a valid answer, and the usual one for work tools |
| Graphics | WebGPU with fallbacks, WebGL2 only, or CSS only? |
| Accessibility | WCAG 2.2 AA by default. Anything stricter? |

Freedom is the point: a developer may replace any part, including the look. If a choice will hurt reading, access or speed, say it once with the reason, then respect the decision and record it.

## 3. Record

After the yes, fill in `${CLAUDE_PLUGIN_ROOT}/templates/refracta.project.md` and save it at the root of the project. Mark what is unknown as `TO CONFIRM`; do not invent facts, numbers, names or testimonials.

## 4. Build

Work in stages, with the matching skill for each. In an existing project, change how it looks and is arranged; leave data, addresses and behaviour as they are unless the plan says otherwise. Work on a branch when the project uses Git.

1. `refracta-foundations`: tokens, fonts, background light, page in plain HTML
2. `refracta-glass`, then `refracta-ui`: navigation, surfaces, dialogs
3. `refracta-motion` and `refracta-transitions`, where they help
4. `refracta-engine`, then `refracta-effects`: only if the plan has a canvas effect
5. `refracta-verify` after each stage, and at the end against the "before"

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs"                        # list the pieces
node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs" glass nav --to refracta # copy some
```

The copied files belong to the project. Edit them freely; running the script again keeps edited files unless `--force` is given. The components are React; in any other project use the CSS and the design-system documents.
