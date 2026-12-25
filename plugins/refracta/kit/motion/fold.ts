import { clamp, project } from "./spring";

/** 0 closed, 1 open. One value joins scroll, gesture and button. */
export type Choice = "open" | "closed" | null;

/** Pinned to scroll: rests closed at the start and open at the end, leaving time to look and to read. */
export const pinnedTarget = (travelled: number, length: number) => clamp((travelled / Math.max(1, length) - 0.12) / 0.55);

/** Not pinned: the closed object is seen whole first and opens as the text comes in. */
export const passingTarget = (top: number, viewport: number) => clamp((viewport * 0.24 - top) / (viewport * 0.42));

/** The visitor's choice wins until scroll reaches the same state. */
export function settle(scroll: number, choice: Choice): { target: number; choice: Choice } {
  if (choice === "open") return scroll >= 1 ? { target: 1, choice: null } : { target: 1, choice };
  if (choice === "closed") return scroll <= 0 ? { target: 0, choice: null } : { target: 0, choice };
  return { target: scroll, choice: null };
}

/** On release, count where the gesture was heading: speed in openings per second. */
export const release = (value: number, velocity: number): Exclude<Choice, null> => (project(value, velocity) > 0.5 ? "open" : "closed");
