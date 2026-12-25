#!/usr/bin/env node
// Copies Refracta pieces, and only the files they need, into a project.
//   node add.mjs                      lists the pieces
//   node add.mjs glass nav venom      copies them to ./refracta
//   node add.mjs all --to src/refracta
// Files that already exist and differ are kept: pass --force to replace them.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = join(dirname(fileURLToPath(import.meta.url)), "..", "kit");
const PIECES = {
  base: ["styles/refracta.css", "styles/tailwind.css", "engine/provider.tsx", "engine/motion-toggle.tsx"],
  glass: ["glass/glass.tsx"], "liquid-glass": ["glass/liquid-glass.tsx"],
  button: ["ui/button.tsx"], nav: ["ui/nav-pill.tsx"], sheet: ["ui/sheet.tsx"], toast: ["ui/toast.tsx"], "message-form": ["ui/message-form.tsx"], quotes: ["ui/quotes.tsx"],
  spring: ["motion/spring.ts"], "scroll-text": ["motion/scroll-text.tsx"], phone: ["motion/folding-phone.tsx", "motion/clock.tsx"], "slide-to-answer": ["motion/slide-to-answer.tsx"], laptop: ["motion/laptop.tsx"], "mini-laptop": ["motion/mini-laptop.tsx"],
  ring: ["motion/ring.tsx"], shelf: ["motion/shelf.tsx"], orbit: ["motion/orbit.tsx"], "iso-stack": ["motion/iso-stack.tsx"],
  "filter-grid": ["transitions/filter-grid.tsx"], "rising-panel": ["transitions/rising-panel.tsx"], "page-transition": ["transitions/view-transitions.css"], sections: ["transitions/sections.ts"],
  venom: ["effects/venom-link.tsx"], marquee: ["effects/marquee-hero.tsx"], globe: ["effects/globe-explorer.tsx"], holo: ["effects/holo-cards.tsx"], bars: ["effects/light-bars.tsx"], "send-wave": ["effects/send-wave.ts"], "ascii-trail": ["effects/ascii-trail.tsx"], "page-reader": ["effects/page-reader.tsx"],
};
const OPTIONAL = { gsap: "text revealed by scroll, marquee entrance", lenis: "smooth scroll with a mouse" };

const args = process.argv.slice(2);
const force = args.includes("--force");
const at = args.indexOf("--to");
if (at >= 0 && !args[at + 1]) fail("--to needs a folder.");
const to = resolve(at >= 0 ? args[at + 1] : "refracta");
const names = args.filter((a, i) => !a.startsWith("--") && (at < 0 || i !== at + 1));

function fail(message) {
  console.error(message);
  process.exit(1);
}
if (!names.length) {
  console.log(`Pieces: ${Object.keys(PIECES).join(", ")}, all\nUsage: node add.mjs <piece...> [--to folder] [--force]`);
  process.exit(0);
}
const wanted = names.includes("all") ? Object.keys(PIECES) : names;
const unknown = wanted.filter((n) => !Object.hasOwn(PIECES, n));
if (unknown.length) fail(`Unknown: ${unknown.join(", ")}. Run without arguments to see the list.`);

const files = new Set();
const packages = new Set();
function follow(file) {
  if (files.has(file)) return;
  files.add(file);
  const source = readFileSync(join(KIT, file), "utf8");
  for (const [, from] of source.matchAll(/(?:from\s+|import\s*\(\s*|import\s+|@import\s+)["']([^"']+)["']/g)) {
    if (!from.startsWith(".")) {
      packages.add(from.split("/").slice(0, from.startsWith("@") ? 2 : 1).join("/"));
      continue;
    }
    const base = join(dirname(file), from);
    const found = [base, `${base}.ts`, `${base}.tsx`].find((f) => /\.\w+$/.test(f) && existsSync(join(KIT, f)));
    if (!found) fail(`${file} imports ${from}, which is missing from the kit.`);
    follow(found);
  }
}
for (const name of new Set(["base", ...wanted])) PIECES[name].forEach((f) => follow(join(f)));

const kept = [];
let written = 0;
for (const file of files) {
  const target = join(to, file);
  const source = readFileSync(join(KIT, file), "utf8");
  if (existsSync(target)) {
    if (readFileSync(target, "utf8") === source) continue;
    if (!force) {
      kept.push(file);
      continue;
    }
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, source);
  written++;
}
const shaders = [...files].some((f) => f.endsWith(".wgsl"));
["react", "react-dom", "next"].forEach((p) => packages.delete(p));
if (shaders) packages.add("@vgpu/wgsl");
console.log(`${written} files written to ${relative(process.cwd(), to) || "."}, ${files.size - written - kept.length} already up to date.`);
if (kept.length) console.log(`Kept because they were edited here (use --force to replace):\n  ${kept.join("\n  ")}`);
if (packages.size) console.log(`Install: npm install ${[...packages].sort().join(" ")}`);
for (const p of packages) if (OPTIONAL[p]) console.log(`  ${p}: ${OPTIONAL[p]}`);
if (shaders) console.log("WebGPU shaders need a loader and types: see references/setup.md in the refracta-engine skill.");
console.log("Import styles/refracta.css once, and mount <GraphicsProvider /> near the root.");
