export const COUNT = 9;

/** Pyramid: the middle one is the tallest. From 0 to 1. */
export const pyramid = Array.from({ length: COUNT }, (_, i) => 1 - (Math.abs(i - (COUNT - 1) / 2) / ((COUNT - 1) / 2)) * 0.62);

/** Height each bar aims for: breathes slowly and grows near the mouse (x from 0 to 1, or null). */
export function heights(time: number, x: number | null): number[] {
  return pyramid.map((h, i) => {
    const near = x === null ? 0 : Math.exp(-(((x * COUNT - i - 0.5) / 1.3) ** 2));
    return Math.min(1.12, h * (1 + 0.05 * Math.sin(time * 0.45 + i * 1.7)) + near * 0.16);
  });
}
