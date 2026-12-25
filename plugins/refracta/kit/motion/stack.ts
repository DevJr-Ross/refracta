import { clamp } from "./spring";

/** Rest at both ends of the track, as a share of the whole. */
const REST = 0.05;

/** From scroll to item: each one has its stop, and the passage takes only the middle of the way. */
export function targetAt(share: number, last: number): number {
  const raw = clamp((share - REST) / (1 - REST * 2)) * last;
  const base = Math.floor(raw);
  const step = clamp((raw - base - 0.3) / 0.4);
  return Math.min(last, base + step * step * (3 - 2 * step));
}

/** From item to scroll: the point where it rests in focus. */
export const shareFor = (index: number, last: number) => REST + (index / last) * (1 - REST * 2);

export interface Place { x: number; y: number; skew: number; scale: number; order: number; shown: boolean; text: number }

/** Place of a card by its distance to the focus, in card widths and heights.
 * Those ahead wait on an upward diagonal. Those behind shrink into a small pile
 * in the bottom corner, so they never cover the text or the controls. */
export function placeOf(index: number, value: number): Place {
  const d = index - value;
  const away = clamp(Math.abs(d));
  const older = Math.max(0, -d - 1);
  const x = d >= 0 ? d * 0.82 : -0.5 * away - older * 0.026;
  const y = d >= 0 ? d * -0.56 : 0.56 * away + older * 0.036;
  return { x, y, skew: 12 * away, scale: 1.1 - (d >= 0 ? 0.25 : 0.52) * away, order: 100 - index, shown: d < 2.6, text: clamp(1 - Math.abs(d) * 2.6) };
}
