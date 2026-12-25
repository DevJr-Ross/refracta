export interface Motion { x: number; y: number; s: number; o: number; vx: number; vy: number; vs: number; vo: number }

export const rest = (): Motion => ({ x: 0, y: 0, s: 1, o: 1, vx: 0, vy: 0, vs: 0, vo: 0 });

const axis = (value: number, speed: number, goal: number, k: number, dt: number): [number, number] => {
  for (let left = Math.min(dt, 0.25); left > 0; left -= 1 / 120) {
    const step = Math.min(left, 1 / 120);
    speed += (k * (goal - value) - 2 * Math.sqrt(k) * speed) * step;
    value += speed * step;
  }
  return [value, speed];
};

/** One step of the spring until rest (or until gone). Returns whether it has arrived. */
export function advance(m: Motion, leaving: boolean, dt: number): boolean {
  [m.x, m.vx] = axis(m.x, m.vx, 0, 150, dt);
  [m.y, m.vy] = axis(m.y, m.vy, 0, 150, dt);
  [m.s, m.vs] = axis(m.s, m.vs, leaving ? 0.82 : 1, 190, dt);
  [m.o, m.vo] = axis(m.o, m.vo, leaving ? 0 : 1, leaving ? 420 : 190, dt);
  if (leaving) return m.o < 0.01;
  return Math.abs(m.x) + Math.abs(m.y) < 0.2 && Math.abs(m.vx) + Math.abs(m.vy) < 4 && Math.abs(m.s - 1) < 0.001 && m.o > 0.995;
}
