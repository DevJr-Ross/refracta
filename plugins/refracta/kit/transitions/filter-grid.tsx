"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { useGraphics } from "../engine/provider";
import { LiquidField } from "../glass/liquid-glass";
import { createBoard, moved } from "./board";
import "../ui/button.css";
import "./filter-grid.css";

export interface GridItem { readonly id: string; readonly name: string; readonly tags: readonly string[] }
interface Props<T extends GridItem> {
  readonly items: readonly T[];
  readonly filters: readonly { readonly id: string; readonly name: string }[];
  /** What goes in each card. Only one card is `active`: under the mouse, with focus, or in the middle of a touch screen. */
  readonly children: (item: T, state: { readonly active: boolean }) => ReactNode;
  /** Keeps the choice in the address, as ?filter=design. Pass null to leave the address alone. */
  readonly param?: string | null;
  readonly text?: { readonly all: string; readonly filter: string; readonly one: string; readonly many: string; readonly move: string; readonly hint: string };
}

const never = () => () => {};

/** Cards that filter, reorder and melt. Every card travels from where it was seen, keeping its speed. Without JavaScript all are shown. */
export function FilterGrid<T extends GridItem>({ items, filters, children, param = "filter", text = { all: "All", filter: "Filter", one: "item", many: "items", move: "Move", hint: "Drag a card to move it, or use the arrow keys on its handle." } }: Props<T>) {
  const list = useRef<HTMLUListElement>(null);
  const board = useRef<ReturnType<typeof createBoard> | null>(null);
  /** A card moved by its handle: keeps focus and stays in view. */
  const stepped = useRef<string | null>(null);
  /** Opens only if the mouse stays for a moment: crossing the grid must not flap every card. */
  const intent = useRef<{ id: string; timer: ReturnType<typeof setTimeout> } | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [order, setOrder] = useState(() => items.map((i) => i.id));
  const [chosen, setChosen] = useState(items[0]?.id);
  const [spoken, setSpoken] = useState("");
  const { paused, reducedMotion } = useGraphics();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const still = paused || reducedMotion;

  const find = (id: string) => items.find((i) => i.id === id)!;
  const shown = (id: string, f = filter) => !f || find(id).tags.includes(f);
  const active = chosen && shown(chosen) ? chosen : order.find((id) => shown(id));

  function announce(ids: readonly string[], id: string) {
    const seen = ids.filter((i) => shown(i));
    setSpoken(`${find(id).name}: ${seen.indexOf(id) + 1}/${seen.length}`);
  }
  const drop = useEffectEvent((ids: string[], id: string) => {
    setOrder(ids);
    announce(ids, id);
  });
  const isStill = useEffectEvent(() => still);

  /** The same as dragging, with a tap or the arrows. After the last comes the first. */
  function step(id: string, by: 1 | -1) {
    const seen = order.filter((i) => shown(i));
    const to = seen[(seen.indexOf(id) + by + seen.length) % seen.length]!;
    if (to === id) return;
    const ids = moved(order, id, to);
    board.current?.remember();
    stepped.current = id;
    setOrder(ids);
    announce(ids, id);
  }
  function choose(next: string | null) {
    if (next === filter) return;
    board.current?.remember();
    setFilter(next);
    const count = order.filter((id) => shown(id, next)).length;
    setSpoken(`${count} ${count === 1 ? text.one : text.many}`);
    if (!param) return;
    const query = new URLSearchParams(location.search);
    if (next) query.set(param, next);
    else query.delete(param);
    history.replaceState(history.state, "", location.pathname + (query.size ? `?${query}` : "") + location.hash);
  }

  // The address rules when opening and when going back.
  const read = useEffectEvent(() => {
    const value = param && new URLSearchParams(location.search).get(param);
    setFilter(filters.some((f) => f.id === value) ? value : null);
  });
  useEffect(() => {
    const onBack = () => read();
    onBack();
    addEventListener("popstate", onBack);
    return () => removeEventListener("popstate", onBack);
  }, []);

  // Before paint: a click right after opening already finds the springs ready.
  useLayoutEffect(() => {
    const made = createBoard(list.current!, { still: () => isStill(), onDrop: (ids, id) => drop(ids, id) });
    board.current = made;
    return () => {
      board.current = null;
      made.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    board.current?.settle();
    const id = stepped.current;
    stepped.current = null;
    const item = id && list.current!.querySelector<HTMLElement>(`[data-card="${CSS.escape(id)}"]`);
    if (!item) return;
    item.querySelector<HTMLElement>(".rf-grid-grip")?.focus({ preventScroll: true });
    const top = list.current!.getBoundingClientRect().top + item.offsetTop;
    if (top < 80 || top + item.offsetHeight > innerHeight - 100) scrollTo({ top: scrollY + top - Math.max(80, (innerHeight - item.offsetHeight) / 2), behavior: still ? "instant" : "smooth" });
  }, [filter, still, order]);

  // Without a mouse, the card in the middle of the screen is active. Side by side, the left one first.
  useEffect(() => {
    if (matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    const pick = () => {
      frame = 0;
      const box = list.current!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      let best: { id: string; far: number } | undefined;
      for (const li of list.current!.children as HTMLCollectionOf<HTMLElement>) {
        const r = li.getBoundingClientRect();
        if (!r.height) continue;
        const across = (r.left + r.width / 2 - box.left) / box.width - 0.5;
        const far = Math.abs(r.top + r.height * (0.4 + across) - innerHeight * 0.45);
        if (!best || far < best.far) best = { id: li.dataset.card!, far };
      }
      if (best) setChosen(best.id);
    };
    const wake = () => void (frame ||= requestAnimationFrame(pick));
    wake();
    addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
    };
  }, []);

  const cardOf = (target: EventTarget) => (target as Element).closest<HTMLElement>("[data-card]")?.dataset.card;
  function hover(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    const id = event.type === "pointerleave" || document.documentElement.hasAttribute("data-dragging") ? undefined : cardOf(event.target);
    if (id === intent.current?.id) return;
    clearTimeout(intent.current?.timer);
    intent.current = id ? { id, timer: setTimeout(() => setChosen(id), 90) } : null;
  }

  return (
    <div className="rf-liquid rf-dark">
      <LiquidField cards={() => [...(list.current?.children ?? [])] as HTMLElement[]} />
      <div role="group" aria-label={text.filter} className="rf-chips" style={mounted ? undefined : { visibility: "hidden" }}>
        {[{ id: null, name: text.all }, ...filters].map((f) => (
          <button key={f.id ?? "all"} type="button" aria-pressed={filter === f.id} onClick={() => choose(f.id)} className="rf-chip">{f.name}</button>
        ))}
      </div>
      <p id="rf-grid-hint" className="rf-muted rf-grid-hint" style={mounted ? undefined : { visibility: "hidden" }}>{text.hint}</p>
      <p role="status" className="rf-sr-only">{spoken}</p>
      <ul ref={list} className="rf-liquid-grid" onPointerMove={hover} onPointerLeave={hover} onFocus={(event) => setChosen((now) => cardOf(event.target) ?? now)}>
        {order.map((id) => (
          <li key={id} data-card={id} data-on={shown(id) ? "" : undefined} className="rf-liquid-card rf-grid-card">
            {children(find(id), { active: id === active })}
            {mounted && (
              <button
                type="button"
                aria-label={`${text.move} ${find(id).name}`}
                aria-describedby="rf-grid-hint"
                className="rf-grid-grip"
                onClick={() => step(id, 1)}
                onKeyDown={(event) => {
                  const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key] as 1 | -1 | undefined;
                  if (!by) return;
                  event.preventDefault();
                  step(id, by);
                }}
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="currentColor">{[4, 10, 16].flatMap((y) => [7, 13].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.5" />))}</svg>
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
