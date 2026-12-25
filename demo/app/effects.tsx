"use client";

import { AsciiTrail } from "@/refracta/effects/ascii-trail";
import { GraphicsProvider } from "@/refracta/engine/provider";
import { ScrollText } from "@/refracta/motion/scroll-text";

const warm = [() => import("@/refracta/glass/liquid-gpu"), () => import("@/refracta/effects/globe-gpu"), () => import("@/refracta/effects/foil-gpu"), () => import("@/refracta/effects/bars-gpu")];

export const Effects = () => (
  <>
    <GraphicsProvider warm={warm} />
    <ScrollText />
    <AsciiTrail />
  </>
);
