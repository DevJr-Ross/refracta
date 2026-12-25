import { advance, rest, type Motion } from "./flip";

interface Place { left: number; top: number; width: number; height: number }
interface Held { item: HTMLElement; grabX: number; grabY: number; from: string[] }
interface Options {
  /** Motion paused or reduced: cards only follow the hand. */
  readonly still: () => boolean;
  /** New order, to pass on to the DOM. `item` is the card that was dropped. */
  readonly onDrop: (ids: string[], id: string) => void;
}

const START = 6;
const LONG_PRESS = 350;
const EDGE = 90;
const FASTEST = 2500;

export function moved<T>(list: readonly T[], from: T, to: T): T[] {
  const next = list.filter((x) => x !== from);
  next.splice(list.indexOf(to), 0, from);
  return next;
}

/** A moving grid: card springs and dragging. The order only reaches the DOM on release. */
export function createBoard(list: HTMLElement, { still, onDrop }: Options) {
  const motions = new Map<HTMLElement, Motion>();
  let before: Map<HTMLElement, Place> | null = null;
  let held: Held | null = null;
  let frame = 0;
  let last = 0;
  const pointer = { id: -1, x: 0, y: 0 };

  const cards = () => [...list.children] as HTMLElement[];
  const idOf = (item: HTMLElement) => item.dataset.card!;
  const byOrder = () => cards().sort((a, b) => Number(a.style.order) - Number(b.style.order));
  const places = () => new Map(cards().filter((i) => i.offsetWidth > 0).map((i) => [i, { left: i.offsetLeft, top: i.offsetTop, width: i.offsetWidth, height: i.offsetHeight }]));

  const unpin = ({ style }: HTMLElement) => (style.position = style.left = style.top = style.width = style.height = style.display = "");
  function clean(item: HTMLElement) {
    motions.delete(item);
    unpin(item);
    item.style.transform = item.style.opacity = item.style.willChange = "";
    item.removeAttribute("data-leaving");
  }
  function paint(item: HTMLElement, m: Motion) {
    // Announcing opacity isolated the blur of the card in the hand.
    item.style.willChange = item === held?.item ? "transform" : "transform, opacity";
    item.style.transform = `translate(${m.x.toFixed(2)}px, ${m.y.toFixed(2)}px) scale(${m.s.toFixed(4)})`;
    item.style.opacity = Math.min(1, Math.max(0, m.o)).toFixed(3);
  }
  /** Whoever changed place starts from where it was seen, in the middle of another change or not. */
  function carry(old: ReadonlyMap<HTMLElement, Place>) {
    for (const item of cards()) {
      const was = old.get(item);
      if (!was || !item.hasAttribute("data-on")) continue;
      const [dx, dy] = [was.left - item.offsetLeft, was.top - item.offsetTop];
      if (!dx && !dy) continue;
      const m = motions.get(item) ?? rest();
      m.x += dx;
      m.y += dy;
      motions.set(item, m);
    }
  }

  function follow({ item, grabX, grabY }: Held, m: Motion, dt: number) {
    // Near the edge of the screen, the page follows.
    const push = pointer.y < EDGE ? pointer.y - EDGE : Math.max(0, pointer.y - innerHeight + EDGE);
    if (push) scrollBy({ top: Math.max(-EDGE, Math.min(EDGE, push)) * 9 * dt, behavior: "instant" });
    const area = list.getBoundingClientRect();
    const x = pointer.x - grabX - area.left;
    const y = pointer.y - grabY - area.top;
    const [cx, cy] = [x + item.offsetWidth / 2, y + item.offsetHeight / 2];
    const over = cards().find((c) => c !== item && c.hasAttribute("data-on") && cx > c.offsetLeft && cx < c.offsetLeft + c.offsetWidth && cy > c.offsetTop && cy < c.offsetTop + c.offsetHeight);
    if (over) {
      const old = places();
      moved(byOrder(), item, over).forEach((c, i) => (c.style.order = `${i}`));
      if (!still()) carry(old);
    }
    const [nx, ny] = [x - item.offsetLeft, y - item.offsetTop];
    // If the place changed, the difference is not the speed of the hand.
    if (!over && dt > 0) {
      const blend = 1 - Math.exp(-dt * 25);
      m.vx += ((nx - m.x) / dt - m.vx) * blend;
      m.vy += ((ny - m.y) / dt - m.vy) * blend;
    }
    m.x = nx;
    m.y = ny;
    m.s += ((still() ? 1 : 1.04) - m.s) * (1 - Math.exp(-dt * 14));
    m.o = 1;
  }

  function tick(now: number) {
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    if (held) follow(held, motions.get(held.item)!, dt);
    for (const [item, m] of [...motions]) {
      if (item !== held?.item && advance(m, item.hasAttribute("data-leaving"), dt)) clean(item);
      else paint(item, m);
    }
    frame = motions.size ? requestAnimationFrame(tick) : 0;
    if (!frame) last = 0;
  }
  const run = () => void (frame ||= requestAnimationFrame(tick));

  // Dragging: mouse anywhere on the card, finger with a long press (scroll stays free) or at once on the grip.
  let waiting: { item: HTMLElement; x: number; y: number; timer: number; touch: boolean } | null = null;
  let justDropped = false;

  const forgetDrop = () => void setTimeout(() => (justDropped = false));

  function lift(item: HTMLElement) {
    // Held by the point that was pressed, not where the drag was recognised.
    const grab = { x: waiting?.x ?? pointer.x, y: waiting?.y ?? pointer.y };
    if (waiting) clearTimeout(waiting.timer);
    waiting = null;
    const from = cards().map(idOf);
    cards().forEach((c, i) => (c.style.order = `${i}`));
    const m = motions.get(item) ?? rest();
    motions.set(item, m);
    const area = list.getBoundingClientRect();
    held = { item, from, grabX: grab.x - area.left - item.offsetLeft - m.x, grabY: grab.y - area.top - item.offsetTop - m.y };
    item.setAttribute("data-held", "");
    document.documentElement.setAttribute("data-dragging", "");
    getSelection()?.removeAllRanges();
    run();
  }
  function release(cancel = false) {
    if (waiting) clearTimeout(waiting.timer);
    waiting = null;
    pointer.id = -1;
    if (!held) return;
    const { item, from } = held;
    held = null;
    item.removeAttribute("data-held");
    document.documentElement.removeAttribute("data-dragging");
    const m = motions.get(item);
    if (m) for (const v of ["vx", "vy"] as const) m[v] = cancel ? 0 : Math.max(-FASTEST, Math.min(FASTEST, m[v]));
    // With Escape the mouse button is still down: the click only comes when it goes up.
    justDropped = true;
    if (!cancel) forgetDrop();
    const ids = cancel ? from : byOrder().map(idOf);
    before = places();
    onDrop(ids, idOf(item));
  }
  function onDown(event: PointerEvent) {
    const target = event.target as Element;
    const item = target.closest<HTMLElement>("[data-card]");
    if (pointer.id !== -1 || event.button !== 0 || !item?.hasAttribute("data-on") || target.closest("a")) return;
    Object.assign(pointer, { id: event.pointerId, x: event.clientX, y: event.clientY });
    const touch = event.pointerType === "touch" && !target.closest("button");
    waiting = { item, touch, x: event.clientX, y: event.clientY, timer: touch ? window.setTimeout(lift, LONG_PRESS, item) : 0 };
  }
  function onMove(event: PointerEvent) {
    if (event.pointerId !== pointer.id) return;
    Object.assign(pointer, { x: event.clientX, y: event.clientY });
    if (!waiting || Math.hypot(pointer.x - waiting.x, pointer.y - waiting.y) < START) return;
    // A finger that moves before the long press is scrolling the page.
    if (waiting.touch) release();
    else lift(waiting.item);
  }
  const onUp = (event: PointerEvent) => {
    if (event.pointerId === pointer.id) release();
    else if (justDropped) forgetDrop();
  };
  const onKey = (event: KeyboardEvent) => void (event.key === "Escape" && held && release(true));
  const onBlur = () => release();
  const onTouch = (event: TouchEvent) => void (held && event.cancelable && event.preventDefault());
  const onNative = (event: Event) => void ((held || waiting || event.type === "dragstart") && !(event.target as Element).closest?.("a") && event.preventDefault());
  const onClick = (event: Event) => {
    if (!justDropped) return;
    event.preventDefault();
    event.stopPropagation();
  };
  list.addEventListener("pointerdown", onDown);
  list.addEventListener("touchmove", onTouch, { passive: false });
  list.addEventListener("dragstart", onNative);
  list.addEventListener("contextmenu", onNative);
  addEventListener("click", onClick, { capture: true });
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("pointerup", onUp);
  addEventListener("pointercancel", onUp);
  addEventListener("keydown", onKey);
  addEventListener("blur", onBlur);

  return {
    /** Remembers where each card is, before React changes the grid. */
    remember() {
      release();
      before = places();
    },
    /** After React changes the grid: each card heads for its new place. */
    settle() {
      const old = before;
      before = null;
      if (held) return;
      cards().forEach((c) => (c.style.order = ""));
      if (!old || still()) {
        cards().forEach(clean);
        return;
      }
      for (const item of cards()) {
        const was = old.get(item);
        if (item.hasAttribute("data-on")) {
          // First clears the fixed position of those that were leaving, to measure the new place.
          unpin(item);
          item.removeAttribute("data-leaving");
          if (!was) motions.set(item, { ...(motions.get(item) ?? rest()), x: 0, y: 0, s: 0.82, o: 0 });
        } else if (was) {
          item.setAttribute("data-leaving", "");
          Object.assign(item.style, { display: "block", position: "absolute", left: `${was.left}px`, top: `${was.top}px`, width: `${was.width}px`, height: `${was.height}px` });
          if (!motions.has(item)) motions.set(item, rest());
        } else {
          clean(item);
        }
      }
      carry(old);
      motions.forEach((m, item) => paint(item, m));
      run();
    },
    dispose() {
      release(true);
      cancelAnimationFrame(frame);
      cards().forEach(clean);
      list.removeEventListener("pointerdown", onDown);
      list.removeEventListener("touchmove", onTouch);
      list.removeEventListener("dragstart", onNative);
      list.removeEventListener("contextmenu", onNative);
      removeEventListener("click", onClick, { capture: true });
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener("keydown", onKey);
      removeEventListener("blur", onBlur);
    },
  };
}
