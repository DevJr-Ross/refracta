import { draw, frame, surface } from "vgpu";
import { sharedGpu } from "../engine/device";
import { palette } from "../engine/palette";
import type { CreateRenderer } from "../engine/renderer";
import shader from "./foil.wgsl";
import { PERSPECTIVE, type Pose } from "../motion/tilt";

const RAD = Math.PI / 180;
/** Must match the array in foil.wgsl. */
const MAX = 12;

/** Draws the film under each card. If nothing moved, it does not draw. */
export const createFor = (cards: () => readonly HTMLElement[], poses: readonly Pose[]): CreateRenderer => async (canvas) => {
  const gpu = await sharedGpu();
  const target = surface(gpu, canvas, { autoResize: false, clearColor: [0, 0, 0, 0] });
  const data = Array.from({ length: MAX }, () => ({ box: new Float32Array(4), pose: new Float32Array(4) }));
  const scene = { size: [1, 1], perspective: PERSPECTIVE, corner: 24, ...palette(canvas), cards: data };
  const foil = draw(gpu, { shader, vertices: 6, instances: MAX, blend: "premultiplied", set: { scene } });
  await foil.compile(target);
  let before = "";

  return {
    lost: gpu.lost,
    resize(w, h) {
      target.resize([w, h]);
      before = "";
    },
    draw() {
      const area = canvas.getBoundingClientRect();
      const list = cards().slice(0, MAX);
      const now = `${area.top.toFixed(1)} ${area.width} ${area.height} ${poses.map((p) => `${p.rx.toFixed(3)},${p.ry.toFixed(3)}`).join(" ")}`;
      if (now === before) return;
      before = now;
      // Measured without the tilt, which the shader does.
      const origin = list[0]!.offsetParent!.getBoundingClientRect();
      list.forEach((card, i) => {
        const [w, h] = [card.offsetWidth / 2, card.offsetHeight / 2];
        const [x, y] = [origin.left - area.left + card.offsetLeft + w, origin.top - area.top + card.offsetTop + h];
        data[i]!.box.set([x, y, w, h]);
        data[i]!.pose.set([poses[i]!.rx * RAD, poses[i]!.ry * RAD, Math.min(1, Math.max(0, (area.top + y) / innerHeight)), i]);
      });
      foil.set({ scene: { ...scene, size: [area.width, area.height] } });
      frame(gpu, (f) => f.pass({ target, clear: [0, 0, 0, 0] }, (pass) => void pass.draw(foil, { instances: list.length })));
    },
    dispose() {
      if (gpu.disposed) return;
      foil.dispose();
      target.dispose();
    },
  };
};
