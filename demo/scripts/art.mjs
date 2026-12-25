// Abstract pictures for the demo, drawn here so nothing needs a licence.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const out = new URL("../public/art/", import.meta.url);
await mkdir(out, { recursive: true });
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (list) => list[Math.floor(random() * list.length)];
const COLOURS = ["#2345e0", "#ff9dc5", "#fbf0ee", "#0f1430", "#8fa2ff", "#f3c7d8", "#1a1a1a", "#dfe4ff"];

function screen(w, h) {
  const [ground, ink, light] = [pick(["#ffffff", "#0f1430", "#f5f5f5", "#fbf0ee"]), pick(COLOURS), pick(COLOURS)];
  const dark = ground === "#0f1430";
  const line = dark ? "#ffffff" : "#1a1a1a";
  const m = w * 0.06;
  let body = `<rect width="${w}" height="${h}" fill="${ground}"/><circle cx="${m * 1.4}" cy="${m}" r="${m * 0.3}" fill="${line}"/>`;
  body += `<rect x="${w - m * 4}" y="${m * 0.75}" width="${m * 3}" height="${m * 0.5}" rx="${m * 0.25}" fill="${line}" opacity=".18"/>`;
  const top = m * 2;
  const tall = h * (0.25 + random() * 0.2);
  body += `<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${ink}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs><rect x="${m}" y="${top}" width="${w - m * 2}" height="${tall}" rx="${m * 0.5}" fill="url(#g)"/>`;
  body += `<circle cx="${w * (0.3 + random() * 0.5)}" cy="${top + tall * 0.6}" r="${tall * 0.32}" fill="${pick(COLOURS)}" opacity=".85"/>`;
  let y = top + tall + m;
  while (y < h - m) {
    const columns = pick(w > h ? [2, 3, 4] : [1, 2]);
    const each = (w - m * (columns + 1)) / columns;
    const high = Math.min(w * (0.12 + random() * 0.16), h - m * 0.5 - y);
    if (high < m * 0.6) break;
    for (let c = 0; c < columns; c++) body += `<rect x="${m + c * (each + m)}" y="${y}" width="${each}" height="${high}" rx="${m * 0.35}" fill="${random() > 0.7 ? pick(COLOURS) : line}" opacity="${random() > 0.7 ? 0.9 : 0.1}"/>`;
    y += high + m * 0.7;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`;
}
const save = (svg, name) => sharp(Buffer.from(svg)).webp({ quality: 80 }).toFile(new URL(name, out).pathname.replace(/^\/(\w:)/, "$1").replaceAll("%20", " "));
for (let i = 0; i < 18; i++) await save(screen(960, 720), `wide-${i}.webp`);
for (let i = 0; i < 6; i++) await save(screen(480, 800), `phone-${i}.webp`);
for (let i = 0; i < 2; i++) await save(screen(1440, 3600), `long-${i}.webp`);
console.log("26 pictures.");
