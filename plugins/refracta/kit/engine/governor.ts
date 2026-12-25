const dprSteps = [2, 1.5, 1];

export type Verdict = "keep" | "lower-dpr" | "lower-level";

const WARMUP = 20;
const WINDOW = 60;
const SLOW_MS = 24;
const GAP_MS = 250;
const STALLS = 3;

/** A single jump (hidden tab) does not count; three in a row mean a stalled device.
 *  Average of 60 frames above 24 ms: lower the resolution; with no steps left, lower the level. */
export function createGovernor(startDpr: number) {
  const steps = [startDpr, ...dprSteps.filter((d) => d < startDpr)];
  let step = 0;
  let skip = WARMUP;
  let count = 0;
  let total = 0;
  let stalls = 0;
  let slowRuns = 0;
  return {
    get dpr() {
      return steps[step] ?? 1;
    },
    feed(ms: number): Verdict {
      if (ms > GAP_MS) return ++stalls >= STALLS ? "lower-level" : "keep";
      stalls = 0;
      if (skip > 0) {
        skip--;
        return "keep";
      }
      total += ms;
      if (++count < WINDOW) return "keep";
      const slow = total / count > SLOW_MS;
      count = total = 0;
      slowRuns = slow ? slowRuns + 1 : 0;
      if (!slow) return "keep";
      // Giving an effect up is final, so it takes two slow averages in a row, not one hiccup.
      if (step >= steps.length - 1) return slowRuns > 1 ? "lower-level" : "keep";
      step++;
      skip = WARMUP;
      return "lower-dpr";
    },
  };
}
