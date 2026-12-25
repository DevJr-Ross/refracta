# Pieces

Every component accepts `text` to replace its English words.

## NavPill

```tsx
<GraphicsProvider />
<NavPill
  sections={[{ id: "top", name: "Home" }, { id: "work", name: "Work" }]}
  actions={<a href="/cv.pdf" className="rf-pill-item" data-kind="solid">CV</a>}
  more={<a href="/pt">Português</a>}
/>
<main>
  <section id="top" tabIndex={-1}>…</section>
  <section id="work" tabIndex={-1}>…</section>
</main>
```

It follows `main > section[id]`; `tabIndex={-1}` lets focus go to the chosen section. `actions` stay in the pill, `more` appears in the panel on small screens. It starts Lenis when there is a mouse and motion is allowed.

## Button

```tsx
<Button onClick={save}>Save</Button>
<Button kind="line" href="/work">See the work</Button>
<Button kind="glass" href="/cv.pdf" download>Download CV</Button>
```

## Sheet

```tsx
<Sheet open={open} onClose={() => setOpen(false)} title="Atlas" note="6 screens" foot={<p>1 / 6</p>}>…</Sheet>
```

## Toast

```tsx
{error && <Toast title="Not saved" detail={error.code} onClose={() => setError(null)}><p>Your text is still here.</p></Toast>}
```

`detail` is for codes during development. Leave it out in production.

## MessageForm

```tsx
<MessageForm
  open={open}
  onClose={() => setOpen(false)}
  to="Studio name"
  onSend={async (message) => (await fetch("/api/contact", { method: "POST", body: JSON.stringify(message) })).json()}
  text={{ quota: "Too many messages today." }}
  tint={1}
/>
```

Your server answers `{ ok: true }`, `{ ok: false, fields: { email: "invalid" } }` or `{ ok: false, reason: "quota" }`. A `reason` picks the text with the same name.

## Quotes

```tsx
<Quotes quotes={[{ id: "a", text: "…", author: "Name", role: "Company", href: "/work/a" }]} />
```

## Classes

`rf-section`, `rf-dark`, `rf-photo`, `rf-label`, `rf-muted`, `rf-link`, `rf-chip` in `rf-chips`, `rf-step` for round arrows, `rf-sr-only`.
