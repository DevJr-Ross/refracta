import type { Locator, Page } from "@playwright/test";
import sharp from "sharp";

const luminance = (rgb: readonly number[]) => rgb.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i]!, 0);

/** Worst contrast, pixel by pixel, between a text and whatever is behind it at this instant. */
export async function worstContrast(page: Page, text: Locator) {
  const { clip, color } = await text.evaluate((e) => {
    const range = document.createRange();
    range.selectNodeContents(e);
    const r = range.getBoundingClientRect();
    const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d")!;
    canvas.fillStyle = getComputedStyle(e).color;
    canvas.fillRect(0, 0, 1, 1);
    (e as HTMLElement).style.setProperty("-webkit-text-fill-color", "transparent", "important");
    return { clip: { x: r.x, y: r.y, width: r.width, height: r.height }, color: [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3) };
  });
  const { data, info } = await sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  await text.evaluate((e) => (e as HTMLElement).style.removeProperty("-webkit-text-fill-color"));
  const ink = luminance(color);
  let worst = Infinity;
  for (let i = 0; i < data.length; i += info.channels) {
    const behind = luminance([data[i]!, data[i + 1]!, data[i + 2]!]);
    worst = Math.min(worst, (Math.max(ink, behind) + 0.05) / (Math.min(ink, behind) + 0.05));
  }
  return worst;
}
