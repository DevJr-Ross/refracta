---
name: refracta-start
description: Start or re-plan a project with the Refracta design system. Asks for parameters, scope and what to keep, adjust or replace in each area, then records the answers in refracta.project.md. Use at the beginning of any site or app that will use Refracta, whenever refracta.project.md is missing, when the user asks to change the design system for a project, or says "use Refracta".
---

# Start a Refracta project

Nothing is built until the project has a `refracta.project.md` that the developer approved. The other Refracta skills read that file and follow it over their own defaults.

## 1. Look first

Read what exists: brief, brand files, `package.json`, current styles, pages. If `refracta.project.md` is already there, read it, ask only what has changed, and update it.

Never ask something the files answer. Say what you found and move on.

## 2. Ask

Ask in the developer's language, in two short rounds. Give a recommendation with each question, so "go with your recommendations" is a complete answer.

**Round one: parameters and scope**
1. What is it, who is it for, and what is the one thing a visitor should do?
2. Which pages or sections, and what is out of scope?
3. Stack: React and Next.js, another React setup, or plain HTML and CSS? New or existing project?
4. Which devices and browsers matter most? Any performance limit?
5. Content: is there real text and pictures, and in which languages?

**Round two: changes to the design system.** For each area ask *keep, adjust or replace*, and only go deeper where the answer is not "keep". The defaults are in `${CLAUDE_PLUGIN_ROOT}/design-system/`.

| Area | What to ask |
|---|---|
| Colour | Brand colours? Which is the accent, and which are the two lights? Light, dark or both? |
| Type and space | Fonts and licences? Denser or airier? |
| Glass | Glass, glassmorphism, liquid glass, or a mix? Where? How clear? |
| UI | Which pieces are needed? Another shape than pills? |
| Motion | Calm, as is, or livelier? Is scroll pinning welcome? |
| Transitions | Between sections, pages, filters: which matter? |
| Effects | Which protagonists, in which sections? None is a valid answer. |
| Graphics | WebGPU with fallbacks, WebGL2 only, or CSS only? |
| Accessibility | WCAG 2.2 AA by default. Anything stricter? |

Freedom is the point: a developer may replace any part, including the look. If a choice will hurt reading, access or speed, say it once with the reason, then respect the decision and record it.

## 3. Record and confirm

Fill in `${CLAUDE_PLUGIN_ROOT}/templates/refracta.project.md` and save it at the root of the project. Mark what is unknown as `TO CONFIRM`; do not invent facts, numbers, names or testimonials. Show a short summary, with one protagonist per section, and wait for approval.

## 4. Hand over

After approval, copy the pieces needed and build in this order, using the matching skill for each step:

1. `refracta-foundations`: tokens, fonts, page in plain HTML
2. `refracta-engine`: only if there is a canvas effect
3. `refracta-glass`, then `refracta-ui`
4. `refracta-motion` and `refracta-transitions`
5. `refracta-effects`, one section at a time
6. `refracta-verify` after each step, not only at the end

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs"                        # list the pieces
node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs" glass nav --to refracta # copy some
```

The copied files belong to the project. Edit them freely; running the script again keeps edited files unless `--force` is given.
