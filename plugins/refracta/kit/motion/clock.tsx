"use client";

import { useSyncExternalStore } from "react";
import "./clock.css";

const minute = () => Math.floor(Date.now() / 60_000);

function subscribe(notify: () => void) {
  let timer = 0;
  const next = () => {
    timer = window.setTimeout(() => {
      notify();
      next();
    }, 60_000 - (Date.now() % 60_000) + 20);
  };
  next();
  return () => clearTimeout(timer);
}

/** The real time of a place, whatever the visitor's zone. Empty on the server: a wrong time is worse than none. */
export function Clock({ timeZone, locale = "en-GB", place }: { timeZone: string; locale?: string; place?: string }) {
  const now = useSyncExternalStore(subscribe, minute, () => 0);
  const show = (options: Intl.DateTimeFormatOptions) => (now ? new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(now * 60_000) : "\u00a0");
  return (
    <>
      <p className="rf-clock">{show({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" })}</p>
      <p className="rf-label rf-clock-date">{show({ weekday: "long", day: "numeric", month: "long" })}{place && `, ${place}`}</p>
    </>
  );
}
