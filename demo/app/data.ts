import type { Slide } from "@/refracta/motion/ring";

const wide = (i: number): Slide => ({ id: `wide-${i}`, name: `Screen ${i + 1}`, src: `/art/wide-${i}.webp`, width: 960, height: 720 });
const phone = (i: number): Slide => ({ id: `phone-${i}`, name: `Phone ${i + 1}`, src: `/art/phone-${i}.webp`, width: 480, height: 800 });
const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => i + from);

export const heroRows = [range(5), range(5, 5), range(5, 10)].map((row) => row.map((i) => `/art/wide-${i}.webp`));
export const groups = [
  { id: "atlas", name: "Atlas", slides: range(6).map(wide) },
  { id: "harbour", name: "Harbour", slides: range(6, 6).map(wide) },
  { id: "meadow", name: "Meadow", slides: range(6, 12).map(wide) },
  { id: "pocket", name: "Pocket", slides: range(6).map(phone) },
];
export const works = [
  { id: "one", name: "Atlas", tags: ["code", "design"], src: "/art/wide-1.webp" },
  { id: "two", name: "Harbour", tags: ["design"], src: "/art/wide-7.webp" },
  { id: "three", name: "Meadow", tags: ["code"], src: "/art/wide-13.webp" },
  { id: "four", name: "Pocket", tags: ["code", "design"], src: "/art/wide-4.webp" },
  { id: "five", name: "Signal", tags: ["design"], src: "/art/wide-10.webp" },
  { id: "six", name: "Orchard", tags: ["code"], src: "/art/wide-16.webp" },
];
export const words = [
  ...["Clear", "Frosted", "Tinted", "Liquid", "Bevel", "Edge", "Blur"].map((word) => ({ word, group: "glass" })),
  ...["Spring", "Inertia", "Drag", "Fold", "Tilt", "Orbit", "Scroll"].map((word) => ({ word, group: "motion" })),
  ...["WebGPU", "WebGL2", "Shader", "Canvas", "Texture", "Fallback"].map((word) => ({ word, group: "engine" })),
];
