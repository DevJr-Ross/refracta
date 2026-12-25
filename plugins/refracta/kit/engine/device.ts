import { init, type Gpu } from "vgpu";

let shared: Promise<Gpu> | undefined;

/** One WebGPU device for every effect. If it is lost, the next request creates another. */
export function sharedGpu(): Promise<Gpu> {
  shared ??= init().then(
    (gpu) => {
      void gpu.lost.then(() => {
        shared = undefined;
        gpu.dispose();
      });
      return gpu;
    },
    (error: unknown) => {
      shared = undefined;
      throw error;
    },
  );
  return shared;
}
