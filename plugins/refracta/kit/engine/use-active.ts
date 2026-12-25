"use client";

import { useEffect, useState, type RefObject } from "react";
import { useGraphics } from "./provider";

/** Is motion allowed, is the element on screen and is the tab visible? */
export function useActive(ref: RefObject<Element | null>, margin = "0px") {
  const { paused, reducedMotion } = useGraphics();
  const [near, setNear] = useState(false);
  const [shown, setShown] = useState(true);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([e]) => setNear(Boolean(e?.isIntersecting)), { rootMargin: margin });
    observer.observe(ref.current);
    const onVisibility = () => setShown(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref, margin]);

  return near && shown && !paused && !reducedMotion;
}
