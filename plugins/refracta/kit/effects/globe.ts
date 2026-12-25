import { spring } from "../motion/spring";
import { rotate, spread, type Vec } from "../motion/sphere";

export const FOV = 2.747; // 1 / tan(20°)
export const FAR = 3.15;
const NEAR = 1.8;
const DRIFT = 0.12;
const TURN = Math.PI * 2;

const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: Vec, b: Vec): Vec => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const unit = (a: Vec): Vec => {
  const l = Math.hypot(a.x, a.y, a.z);
  return { x: a.x / l, y: a.y / l, z: a.z / l };
};

/** Place of each screen on the sphere, those of each group together. `counts` is how many each group has. */
export function place(counts: readonly number[]): Vec[][] {
  const flat = (p: Vec) => unit({ x: p.x, y: p.y * 0.86, z: p.z });
  const free = spread(counts.reduce((a, b) => a + b, 0)).map(flat);
  const homes = spread(counts.length).map(flat);
  const zones: Vec[][] = counts.map(() => []);
  // In turns, so no group is left only with what is far from home.
  for (let round = 0; free.length; round++) {
    counts.forEach((count, w) => {
      if (round >= count) return;
      let best = 0;
      free.forEach((p, i) => { if (dot(p, homes[w]!) > dot(free[best]!, homes[w]!)) best = i; });
      zones[w]!.push(free.splice(best, 1)[0]!);
    });
  }
  return zones;
}

export const middle = (zone: readonly Vec[]): Vec => unit(zone.reduce((a, p) => ({ x: a.x + p.x, y: a.y + p.y, z: a.z + p.z }), { x: 0, y: 0, z: 0 }));

/** The turn that puts a point in front of the camera. */
export const facing = (p: Vec) => ({ yaw: Math.atan2(-p.x, p.z), pitch: Math.atan2(p.y, Math.hypot(p.x, p.z)) });

/** Rotation and camera. The hand rules; on release there is inertia; a dive always starts from where you are. */
export function createGlobe() {
  const now = { yaw: 0.4, pitch: 0.12, dist: FAR };
  const speed = { yaw: DRIFT, pitch: 0, dist: 0 };
  let held = false;
  let goal: { yaw: number; pitch: number } | null = null;

  return {
    now: now as Readonly<typeof now>,
    grab() {
      held = true;
      Object.assign(speed, { yaw: 0, pitch: 0 });
    },
    drag(dx: number, dy: number) {
      if (goal) return;
      now.yaw += dx;
      now.pitch = Math.min(0.9, Math.max(-0.9, now.pitch + dy));
    },
    release(vx: number, vy: number) {
      held = false;
      if (!goal) Object.assign(speed, { yaw: Math.max(-6, Math.min(6, vx)), pitch: Math.max(-4, Math.min(4, vy)) });
    },
    dive(to: Vec | null) {
      if (!to) return void (goal = null);
      const { yaw, pitch } = facing(to);
      // By the shortest way.
      goal = { yaw: yaw + Math.round((now.yaw - yaw) / TURN) * TURN, pitch };
    },
    /** Returns whether it has reached the chosen group. */
    advance(dt: number): boolean {
      const pull = (key: "yaw" | "pitch" | "dist", target: number, slow: number) => {
        // The common spring, in slow motion so the journey can be seen.
        const s = spring(now[key], speed[key] * slow, target, dt / slow);
        now[key] = s.value;
        speed[key] = s.speed / slow;
      };
      pull("dist", goal ? NEAR : FAR, goal ? 3.4 : 2.8);
      if (goal) {
        pull("yaw", goal.yaw, 2.4);
        pull("pitch", goal.pitch, 2.4);
        return Math.abs(now.dist - NEAR) < 0.05 && Math.abs(now.yaw - goal.yaw) + Math.abs(now.pitch - goal.pitch) < 0.03;
      }
      if (!held) {
        const fade = Math.exp(-dt * 1.8);
        speed.yaw = DRIFT + (speed.yaw - DRIFT) * fade;
        speed.pitch *= fade;
        now.yaw += speed.yaw * dt;
        now.pitch = Math.min(0.9, Math.max(-0.9, now.pitch + speed.pitch * dt));
        // Returns slowly to the equator.
        now.pitch += (0.12 - now.pitch) * (1 - Math.exp(-dt * 0.25));
      }
      return false;
    },
  };
}

export type Globe = ReturnType<typeof createGlobe>;

export interface Tile { readonly at: Vec; readonly half: readonly [number, number] }

/** Which screen is under the pointer. `x` and `y` in units of half the height, from the centre. */
export function pick(tiles: readonly Tile[], { yaw, pitch, dist }: Globe["now"], x: number, y: number): number {
  const ray = unit({ x: x / FOV, y: y / FOV, z: -1 });
  const b = ray.z * dist;
  const inside = b * b - (dist * dist - 1);
  if (inside < 0) return -1;
  const t = -b - Math.sqrt(inside);
  const hit = { x: ray.x * t, y: ray.y * t, z: dist + ray.z * t };
  return tiles.findIndex(({ at, half }) => {
    const up = { x: 0, y: 1, z: 0 };
    const right = unit(cross(up, at));
    const top = cross(at, right);
    const [c, r, u] = [at, right, top].map((v) => rotate(v, yaw, pitch)) as [Vec, Vec, Vec];
    const depth = dot(hit, c);
    return depth > 0.5 && Math.abs(dot(hit, r) / depth) < half[0] && Math.abs(dot(hit, u) / depth) < half[1];
  });
}
