import { spring } from "./spring";

/** Degrees. Little: the text has to be readable while it moves. */
export const LIMIT = 8;
export const PERSPECTIVE = 900;

export interface Pose { rx: number; ry: number; vx: number; vy: number; goalX: number; goalY: number }
export const flat = (): Pose => ({ rx: 0, ry: 0, vx: 0, vy: 0, goalX: 0, goalY: 0 });

/** Pointer inside the card, from 0 to 1. The side it is on moves away. */
export function aim(pose: Pose, x: number, y: number) {
  const inside = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1));
  pose.goalX = -inside(y) * LIMIT;
  pose.goalY = inside(x) * LIMIT;
}

/** Returns whether it is already still. */
export function advance(pose: Pose, dt: number): boolean {
  const x = spring(pose.rx, pose.vx, pose.goalX, dt);
  const y = spring(pose.ry, pose.vy, pose.goalY, dt);
  Object.assign(pose, { rx: x.value, vx: x.speed, ry: y.value, vy: y.speed });
  const done = Math.abs(pose.rx - pose.goalX) + Math.abs(pose.ry - pose.goalY) < 0.01 && Math.abs(pose.vx) + Math.abs(pose.vy) < 0.05;
  if (done) Object.assign(pose, { rx: pose.goalX, ry: pose.goalY, vx: 0, vy: 0 });
  return done;
}
