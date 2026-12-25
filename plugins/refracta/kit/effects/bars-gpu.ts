import { effect, frame, surface } from "vgpu";
import { sharedGpu } from "../engine/device";
import { palette } from "../engine/palette";
import type { CreateRenderer } from "../engine/renderer";
import { heights } from "./bars";
import shader from "./bars.wgsl";

export const create: CreateRenderer = async (canvas) => {
  const gpu = await sharedGpu();
  const target = surface(gpu, canvas, { autoResize: false });
  const colours = palette(canvas);
  const now = heights(0, null);
  const bars = Array.from({ length: 3 }, () => new Float32Array(4));
  const light = effect(gpu, shader, { set: { scene: { size: [1, 1], time: 0, pointer: -1, ...colours, bars } } });
  await light.compile(target);
  let pointer: number | null = null;
  const move = (event: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const over = event.pointerType === "mouse" && event.clientY > r.top && event.clientY < r.bottom;
    pointer = over ? (event.clientX - r.left) / r.width : null;
  };
  const leave = () => (pointer = null);
  addEventListener("pointermove", move, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  let last = 0;

  return {
    lost: gpu.lost,
    resize: (w, h) => target.resize([w, h]),
    draw(time) {
      const ease = 1 - Math.exp(-Math.min(0.1, time - last) * 3.2);
      last = time;
      heights(time, pointer).forEach((goal, i) => {
        now[i]! += (goal - now[i]!) * ease;
        bars[i >> 2]![i & 3] = now[i]!;
      });
      light.set({ scene: { size: [target.size[0], target.size[1]], time, pointer: pointer ?? -1, ...colours, bars } });
      frame(gpu, (f) => void f.pass(target, light));
    },
    dispose() {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      if (!gpu.disposed) target.dispose();
    },
  };
};
