export type Level = "a" | "b" | "c";

export interface Capabilities {
  /** A real WebGPU adapter, not an emulated one. */
  readonly webgpu: boolean;
  /** WebGL2 without a performance caveat. */
  readonly webgl2: boolean;
  readonly cores: number;
  /** GB, when the browser says so. */
  readonly memory?: number;
}

export interface Preferences {
  readonly reducedMotion: boolean;
  readonly paused: boolean;
  readonly saveData: boolean;
}

const rank = { c: 0, b: 1, a: 2 } as const;

export const lowest = (...levels: readonly Level[]): Level =>
  levels.reduce((x, y) => (rank[y] < rank[x] ? y : x), "a");

export const below = (level: Level): Level => (level === "a" ? "b" : "c");

export function capacity(c: Capabilities): Level {
  const capable = c.cores >= 4 && (c.memory ?? 4) >= 4;
  if (c.webgpu && capable) return "a";
  return c.webgl2 ? "b" : "c";
}

export function effectiveLevel(c: Capabilities, p: Preferences, ceiling: Level = "a"): Level {
  if (p.reducedMotion || p.paused || p.saveData) return "c";
  const level = lowest(capacity(c), ceiling);
  // A ceiling of B is no use to a device that only has WebGPU.
  return level === "b" && !c.webgl2 ? "c" : level;
}

export function parseForced(search: string): Level | undefined {
  const value = new URLSearchParams(search).get("gpu");
  return value === "a" || value === "b" || value === "c" ? value : undefined;
}
