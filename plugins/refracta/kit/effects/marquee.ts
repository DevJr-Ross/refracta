/** Height of a row relative to the hero. The CSS poster uses the same value. */
export const PITCH = 0.36;

/** One sheet with the three rows, in units: multiplied by the screen scale, in CSS and in the shader. */
export const SHEET = { card: [240, 180], gap: 16, step: 256, pitch: 196, radius: 14, rows: 3, shift: [0, 0.5, 0.25] } as const;

const DRIFT = [26, -26, 26];
const FRICTION = 2.2;

/** Position and speed of each row, in px. The drag rules; on release, inertia returns to the drift. */
export function createMarquee() {
  const offset = [0, 0, 0];
  const speed = [...DRIFT];
  let held = -1;
  return {
    /** Entrance: 0 with the pictures right at the camera, 1 in place. */
    enter: { value: 1 },
    offset: offset as readonly number[],
    grab(row: number) {
      held = row;
      speed[row] = 0;
    },
    drag(dx: number) {
      if (held >= 0) offset[held]! += dx;
    },
    release(velocity: number) {
      if (held >= 0) speed[held] = Math.max(-3000, Math.min(3000, velocity));
      held = -1;
    },
    advance(dt: number) {
      for (let r = 0; r < 3; r++) {
        if (r === held) continue;
        speed[r] = DRIFT[r]! + (speed[r]! - DRIFT[r]!) * Math.exp(-FRICTION * dt);
        offset[r]! += speed[r]! * dt;
      }
    },
  };
}

export type Marquee = ReturnType<typeof createMarquee>;
