import { assignTurns, type Candidate, type Turn } from "./arbiter";
import { detect } from "./detect";
import { below, effectiveLevel, lowest, parseForced, type Capabilities, type Level } from "./level";

// Bundlers replace this at build time. Declared here so that projects without Node types compile.
declare const process: { readonly env: { readonly NODE_ENV?: string } };

export interface GraphicsState {
  readonly level: Level;
  readonly detected: boolean;
  readonly paused: boolean;
  readonly reducedMotion: boolean;
}

export const initialState: GraphicsState = { level: "c", detected: false, paused: false, reducedMotion: false };

const KEY = "refracta-motion";
const listeners = new Set<() => void>();
let state = initialState;
let capabilities: Capabilities | undefined;
let ceiling: Level = "a";
let saveData = false;
let started = false;
let requested = false;
let forced: Level | undefined;

function update(patch: Partial<GraphicsState> = {}) {
  const next = { ...state, ...patch };
  next.level = capabilities ? effectiveLevel(capabilities, { ...next, saveData }, ceiling) : "c";
  state = next;
  const root = document.documentElement;
  root.dataset.level = next.level;
  root.toggleAttribute("data-still", next.paused || next.reducedMotion);
  listeners.forEach((l) => l());
}

export const graphics = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  setPaused(paused: boolean) {
    try {
      localStorage.setItem(KEY, paused ? "paused" : "running");
    } catch {
      // Without storage, the choice lasts for this visit only.
    }
    update({ paused });
  },
  /** Failure or slowness at a level: step down until the end of the visit. */
  lower(from: Level) {
    const next = lowest(ceiling, below(from));
    if (next === ceiling) return;
    ceiling = next;
    update();
  },
  start() {
    if (started) return;
    started = true;
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    query.addEventListener("change", () => update({ reducedMotion: query.matches }));
    addEventListener("storage", (e) => e.key === KEY && update({ paused: e.newValue === "paused" }));
    saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    let paused = false;
    try {
      paused = localStorage.getItem(KEY) === "paused";
    } catch {}
    if (process.env.NODE_ENV === "development") ceiling = (forced = parseForced(location.search)) ?? "a";
    update({ paused, reducedMotion: query.matches });
  },
  /** Called by whoever is about to draw. A page with no effect in sight never pays for detection. */
  request() {
    if (requested) return;
    requested = true;
    const run = async () => {
      capabilities = await detect(forced !== undefined);
      update({ detected: true });
    };
    // After paint, and when the browser is idle.
    const whenIdle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => void run(), { timeout: 2000 }) : setTimeout(() => void run(), 200));
    if (document.readyState === "complete") whenIdle();
    else addEventListener("load", whenIdle, { once: true });
  },
};

// Arbiter: which canvas draws now.
const stages = new Map<string, Candidate & { notify: (turn: Turn) => void; turn?: Turn }>();
let watching = false;

function rearrange() {
  const turns = assignTurns([...stages.values()], document.hidden);
  // Those that stop are told before the one that starts, so two never draw at once.
  const changed = [...stages.values()].filter((s) => s.turn !== turns.get(s.id));
  changed.sort((a, b) => Number(turns.get(a.id) === "active") - Number(turns.get(b.id) === "active"));
  for (const s of changed) {
    s.turn = turns.get(s.id)!;
    s.notify(s.turn);
  }
}

export function joinArbiter(id: string, notify: (turn: Turn) => void) {
  if (!watching) {
    watching = true;
    document.addEventListener("visibilitychange", rearrange);
  }
  stages.set(id, { id, area: 0, near: false, notify });
  return {
    report(patch: Partial<Pick<Candidate, "area" | "near">>) {
      const stage = stages.get(id);
      if (!stage) return;
      Object.assign(stage, patch);
      rearrange();
    },
    leave() {
      stages.delete(id);
      rearrange();
    },
  };
}
