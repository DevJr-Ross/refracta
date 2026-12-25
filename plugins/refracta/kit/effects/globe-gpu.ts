import { draw, frame, sampler, surface, texture } from "vgpu";
import { sharedGpu } from "../engine/device";
import { palette } from "../engine/palette";
import type { CreateRenderer } from "../engine/renderer";
import { breathe, cover, fetchImage } from "./atlas";
import type { Globe, Tile } from "./globe";
import shader from "./globe.wgsl";

/** Must match MAX in globe.wgsl. */
export const MAX = 60;
const LEVELS = 4;
const COLUMNS = 8;
const CELL = 384;

interface Scene {
  readonly globe: Globe;
  readonly tiles: readonly (Tile & { readonly group: number; readonly src: string })[];
  /** Read in every frame: screen under the pointer and chosen group. */
  readonly focus: () => { readonly over: number; readonly group: number };
  readonly onArrive: () => void;
}

export const createFor = ({ globe, tiles, focus, onArrive }: Scene): CreateRenderer => async (canvas) => {
  const gpu = await sharedGpu();
  const rows = Math.ceil(tiles.length / COLUMNS);
  const sheet = texture(gpu, { kind: "2d", size: [COLUMNS * CELL, rows * CELL], format: "rgba8unorm", mipLevelCount: LEVELS, usage: ["texture_binding", "copy_dst", "render_attachment"] });
  // Very reduced pictures shimmer without smaller levels: each one is drawn from the one before.
  const levels = Array.from({ length: LEVELS }, (_, level) => {
    const el = Object.assign(document.createElement("canvas"), { width: CELL >> level, height: CELL >> level });
    const ctx = el.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    return { el, ctx };
  });
  for (const [i, { src, half }] of tiles.entries()) {
    // A picture that fails leaves a grey plate; the globe goes on.
    const image = await fetchImage(src).catch(() => null);
    levels.forEach(({ el, ctx }, level) => {
      ctx.fillStyle = "#3a3a3a";
      ctx.fillRect(0, 0, el.width, el.height);
      if (!level && image) cover(ctx, image, 0, 0, (CELL * half[0]) / Math.max(...half), (CELL * half[1]) / Math.max(...half));
      else if (level) ctx.drawImage(levels[level - 1]!.el, 0, 0, el.width, el.height);
      gpu.device.queue.gpu.copyExternalImageToTexture({ source: el }, { texture: sheet.gpu, mipLevel: level, origin: [((i % COLUMNS) * CELL) >> level, (Math.floor(i / COLUMNS) * CELL) >> level] }, [el.width, el.height]);
    });
    image?.close();
    // A few per turn: all at once would hold the scroll.
    if (i % 4 === 3) await breathe();
  }
  const { night } = palette(canvas);
  const target = surface(gpu, canvas, { autoResize: false, depth: true, msaa: true });
  const data = Array.from({ length: MAX }, () => ({ at: new Float32Array(4), look: new Float32Array(4) }));
  tiles.forEach(({ at, half }, i) => {
    data[i]!.at.set([at.x, at.y, at.z, half[0]]);
    data[i]!.look.set([half[1], i, 0, 1]);
  });
  const scene = { turn: [0, 1, 0, 1], view: [1, 3, COLUMNS, rows], tiles: data };
  const plates = draw(gpu, {
    shader,
    vertices: 6 * 6 * 6,
    instances: tiles.length,
    multisample: { alphaToCoverage: true },
    set: { scene, sheet, smooth_sampler: sampler(gpu, { minFilter: "linear", magFilter: "linear", mipmapFilter: "linear" }) },
  });
  await plates.compile(target);
  let last = 0;

  return {
    lost: gpu.lost,
    resize: (w, h) => target.resize([w, h]),
    draw(time) {
      const dt = Math.min(0.05, Math.max(0, time - last));
      last = time;
      if (globe.advance(dt)) onArrive();
      const { yaw, pitch, dist } = globe.now;
      const { over, group } = focus();
      const ease = 1 - Math.exp(-dt * 9);
      tiles.forEach((tile, i) => {
        const look = data[i]!.look;
        const mine = group < 0 || tile.group === group;
        look[2]! += ((i === over || (group >= 0 && mine) ? 1 : 0) - look[2]!) * ease;
        look[3]! += ((mine ? 1 : 0.22) - look[3]!) * ease;
      });
      scene.turn = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
      scene.view[0] = target.size[0] / target.size[1];
      scene.view[1] = dist;
      plates.set({ scene });
      frame(gpu, (f) => f.pass({ target, clear: [...night, 1] }, (pass) => void pass.draw(plates)));
    },
    dispose() {
      if (gpu.disposed) return;
      plates.dispose();
      target.dispose();
      sheet.destroy();
    },
  };
};
