import { effect, frame, surface } from "vgpu";
import { sharedGpu } from "../engine/device";
import { palette } from "../engine/palette";
import type { CreateRenderer } from "../engine/renderer";
import shader from "./liquid.wgsl";

/** Cards visible at once. Must match MAX in liquid.wgsl. */
const MAX = 12;

/** Reads where each card is in this frame and draws the glass underneath it. */
export const createFor = (cards: () => readonly HTMLElement[]): CreateRenderer => async (canvas) => {
  const colours = palette(canvas);
  const gpu = await sharedGpu();
  const target = surface(gpu, canvas, { autoResize: false });
  const box = Array.from({ length: MAX }, () => new Float32Array(4));
  const melt = Array.from({ length: MAX }, () => new Float32Array(4));
  const glass = effect(gpu, shader, { set: { scene: { size: [1, 1], pixel: 1, time: 0, light: [0, 0], corner: 28, count: 0, ...colours, box, melt } } });
  await glass.compile(target);

  const pointer = { x: 0, y: 0, seen: false };
  const light = { x: 0, y: 0, placed: false };
  const onMove = (event: PointerEvent) => Object.assign(pointer, { x: event.clientX, y: event.clientY, seen: event.pointerType === "mouse" });
  addEventListener("pointermove", onMove, { passive: true });
  const speeds = new WeakMap<HTMLElement, { x: number; y: number; k: number }>();
  let last = 0;
  const corner = parseFloat(getComputedStyle(cards()[0] ?? canvas).borderTopLeftRadius) || 28;

  return {
    lost: gpu.lost,
    resize: (w, h) => target.resize([w, h]),
    draw(time) {
      const dt = Math.max(1 / 240, time - last);
      last = time;
      const area = canvas.getBoundingClientRect();
      const top = cards()[0]?.parentElement?.getBoundingClientRect().top ?? 0;
      const seen: { k: number; o: number; at: [number, number, number, number] }[] = [];
      for (const card of cards()) {
        if (seen.length === MAX) break;
        const r = card.getBoundingClientRect();
        if (r.width < 2) continue;
        // Speed relative to the group, scroll excluded: speed is what melts the glass.
        const [x, y] = [r.left + r.width / 2 - area.left, r.top + r.height / 2 - top];
        const was = speeds.get(card) ?? { x, y, k: 1 };
        const speed = Math.hypot(x - was.x, y - was.y) / dt;
        // In the hand, the glass joins its neighbours even at rest.
        const goal = Math.min(70, (card.hasAttribute("data-held") ? 44 : 1) + speed * 0.07);
        const k = was.k + (goal - was.k) * (1 - Math.exp(-dt * (goal > was.k ? 18 : 5)));
        speeds.set(card, { x, y, k });
        if (r.bottom < area.top - 80 || r.top > area.bottom + 80) continue;
        seen.push({ k, o: Number(card.style.opacity || 1), at: [r.left + r.width / 2 - area.left, r.top + r.height / 2 - area.top, r.width / 2, r.height / 2] });
      }
      // The shader joins each card to the ones before: the one that melts most goes last, to catch every neighbour.
      seen.sort((a, b) => a.k - b.k).forEach(({ k, o, at }, i) => {
        box[i]!.set(at);
        melt[i]!.set([k, o, 0, 0]);
      });
      const count = seen.length;
      const goal = pointer.seen ? { x: pointer.x - area.left, y: pointer.y - area.top } : { x: area.width * (0.5 + 0.3 * Math.cos(time * 0.2)), y: area.height * 0.2 };
      const follow = light.placed ? 1 - Math.exp(-dt * 5) : 1;
      Object.assign(light, { x: light.x + (goal.x - light.x) * follow, y: light.y + (goal.y - light.y) * follow, placed: true });
      glass.set({ scene: { size: [area.width, area.height], pixel: area.width / target.size[0], time, light: [light.x, light.y], corner, count, ...colours, box, melt } });
      frame(gpu, (f) => void f.pass(target, glass));
    },
    dispose() {
      removeEventListener("pointermove", onMove);
      if (!gpu.disposed) target.dispose();
    },
  };
};
