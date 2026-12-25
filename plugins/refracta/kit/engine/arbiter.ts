export type Turn = "active" | "paused" | "released";

export interface Candidate {
  readonly id: string;
  /** Visible area in px². */
  readonly area: number;
  /** Less than one screen away. */
  readonly near: boolean;
}

/** Only the canvas with the largest visible area draws. Those far away release their resources. */
export function assignTurns(candidates: readonly Candidate[], pageHidden: boolean): Map<string, Turn> {
  const winner = pageHidden
    ? undefined
    : candidates.reduce<Candidate | undefined>((best, c) => (c.area > (best?.area ?? 0) ? c : best), undefined);
  return new Map(candidates.map((c) => [c.id, c === winner ? "active" : c.near || c.area > 0 ? "paused" : "released"]));
}
