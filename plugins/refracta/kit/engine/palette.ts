export type RGB = [number, number, number];

let context: CanvasRenderingContext2D | null | undefined;

/** Any CSS colour (hex, oklch, color-mix…) as sRGB from 0 to 1. */
export function toRGB(css: string): RGB {
  context ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  if (!context) return [0, 0, 0];
  context.fillStyle = "#000";
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r! / 255, g! / 255, b! / 255];
}

/**
 * The colours every shader uses, read from the CSS tokens where the canvas sits. Change them in
 * tokens.css (or on any ancestor) and the effects follow. They are read when an effect starts.
 */
export function palette(el: Element) {
  const style = getComputedStyle(el);
  const read = (name: string, fallback: string) => toRGB(style.getPropertyValue(name).trim() || fallback);
  return {
    accent: read("--rf-accent", "#2345e0"),
    glow: read("--rf-glow", "#ff9dc5"),
    shine: read("--rf-shine", "#fbf0ee"),
    night: read("--rf-night", "#000"),
  };
}
