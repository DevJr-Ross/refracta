"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { MotionToggle } from "../engine/motion-toggle";
import { useGraphics } from "../engine/provider";
import { Glass } from "../glass/glass";
import { followSections, smoothScroll } from "../transitions/sections";
import "./nav-pill.css";

interface Props {
  /** One per `main > section[id]`, in page order. */
  readonly sections: readonly { readonly id: string; readonly name: string }[];
  /** Short links or buttons kept in the pill: language, CV, sign in. */
  readonly actions?: ReactNode;
  /** The same extras for small screens, inside the panel. */
  readonly more?: ReactNode;
  readonly tone?: "light" | "dark";
  readonly text?: { readonly menu: string; readonly open: string; readonly pause: string; readonly resume: string };
}

/** Glass navigation: current section, progress and a panel. Bottom on phones, top on wide screens. Without JavaScript the panel still opens. */
export function NavPill({ sections, actions, more, tone = "light", text = { menu: "Main", open: "open menu", pause: "Pause motion", resume: "Resume motion" } }: Props) {
  const [active, setActive] = useState(sections[0]!.id);
  const [waiting, setWaiting] = useState(true);
  const { paused, reducedMotion } = useGraphics();
  const id = `rf-nav-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const current = sections.find((s) => s.id === active) ?? sections[0]!;

  useEffect(() => followSections({
    onSection: setActive,
    onProgress: (value) => bar.current?.style.setProperty("--progress", value.toFixed(4)),
  }), []);

  // The glass waits for the first gesture, so it costs nothing at load.
  useEffect(() => {
    const gestures = ["scroll", "pointermove", "touchstart", "keydown"] as const;
    const wake = () => {
      setWaiting(false);
      forget();
    };
    const forget = () => gestures.forEach((g) => removeEventListener(g, wake));
    gestures.forEach((g) => addEventListener(g, wake, { passive: true }));
    return forget;
  }, []);

  useEffect(() => (paused || reducedMotion ? undefined : smoothScroll()), [paused, reducedMotion]);

  return (
    <nav aria-label={text.menu}>
      <div className="rf-pill">
        <Glass waiting={waiting} tone={tone} className="rf-pill-bar">
          <button type="button" popoverTarget={id} className="rf-pill-item rf-pill-current">
            <span>{current.name}</span>
            <span className="rf-sr-only">, {text.open}</span>
            <span className="rf-pill-progress" aria-hidden="true"><span ref={bar} /></span>
          </button>
          {actions}
          <span className="rf-pill-wide"><MotionToggle pause={text.pause} resume={text.resume} /></span>
        </Glass>
      </div>
      <div ref={panel} id={id} popover="auto" className="rf-pill-panel">
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={s.id === active ? "location" : undefined}
                onClick={() => {
                  panel.current?.hidePopover();
                  // The next Tab continues inside the chosen section, which needs tabIndex={-1}.
                  document.getElementById(s.id)?.focus({ preventScroll: true });
                }}
              >
                {s.name}
              </a>
            </li>
          ))}
        </ul>
        <div className="rf-pill-more">
          {more}
          <MotionToggle pause={text.pause} resume={text.resume} text />
        </div>
      </div>
    </nav>
  );
}
