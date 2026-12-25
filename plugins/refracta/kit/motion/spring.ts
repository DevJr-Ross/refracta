export interface Spring { value: number; speed: number }

/** Stiffness used across the system. Higher is snappier. Damping always follows it, so nothing bounces. */
export const STIFFNESS = 210;

/**
 * One step of a critically damped spring: starts from the value on screen, keeps its speed and can change
 * target at any instant. Taken in short steps so it lasts the same on slow screens.
 */
export function spring(value: number, speed: number, target: number, dt: number, k = STIFFNESS): Spring {
  for (let left = Math.min(dt, 0.25); left > 0; left -= 1 / 60) {
    const step = Math.min(left, 1 / 60);
    speed += (k * (target - value) - 2 * Math.sqrt(k) * speed) * step;
    value += speed * step;
  }
  return { value, speed };
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Where a gesture was heading: the value it would reach with a little of its speed left. */
export const project = (value: number, speed: number, seconds = 0.18) => value + speed * seconds;
