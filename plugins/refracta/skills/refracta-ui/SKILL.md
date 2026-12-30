---
name: refracta-ui
description: Refracta interface pieces - glass navigation, buttons, chips, dialogs, notices, contact forms and quotes. Use when adding or reviewing navigation, buttons, filters, modals, toasts, message forms or testimonials in a project that uses Refracta.
---

# Refracta UI

Read `refracta.project.md` first. If it is missing, use `refracta-start`. Spec: `${CLAUDE_PLUGIN_ROOT}/design-system/ui.md`. Props and examples: [references/pieces.md](references/pieces.md).

```sh
node "${CLAUDE_PLUGIN_ROOT}/scripts/add.mjs" nav button sheet toast message-form quotes --to refracta
```

## Decide

- One solid button per view. If a `VenomLink` is there, it is that button.
- A secondary action over pictures uses `kind="glass"`; over paper, `kind="line"`.
- Something to read or look at closely opens in `Sheet`. A yes or no does not need one.
- A failure uses `Toast` and stays. A success that is already visible needs no notice.

- Tables, charts and form fields stay on a nearly opaque surface. See `${CLAUDE_PLUGIN_ROOT}/design-system/composition.md`.

## Forms

- Validate in the browser with `checkMessage`, and again on the server with the same function.
- Protect the endpoint without bothering people: a hidden trap field, a minimum time to fill in, a limit per address. Keep keys in the server environment and out of the repository.
- `onSend` answers `{ ok: true }` only after the mail service accepted the message. Never show "Sent" on hope.
- Offer a plain e-mail link too.

## Quotes

Use real words with the author's permission. While there are none, set `example: true`, which shows a visible label, and keep the section out of production.

## Check

Tab through it, close everything with Escape, and see where focus lands. Try long names, long translations and 320 px.
