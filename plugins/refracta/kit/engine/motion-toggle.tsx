"use client";

import { useSyncExternalStore } from "react";
import { graphics } from "./store";
import { useGraphics } from "./provider";
import "./engine.css";

const never = () => () => {};

/** Without JavaScript, or with reduced motion set in the system, there is nothing to pause. */
export function MotionToggle({ pause = "Pause motion", resume = "Resume motion", text = false }: { pause?: string; resume?: string; text?: boolean }) {
  const { paused, reducedMotion } = useGraphics();
  const mounted = useSyncExternalStore(never, () => true, () => false);
  const label = paused ? resume : pause;
  return (
    <button
      type="button"
      onClick={() => graphics.setPaused(!paused)}
      aria-label={text ? undefined : label}
      title={text ? undefined : label}
      className="rf-toggle"
      style={mounted && !reducedMotion ? undefined : { visibility: "hidden" }}
    >
      <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.500 2.500h3v11h-3z" />}
      </svg>
      {text && label}
    </button>
  );
}
