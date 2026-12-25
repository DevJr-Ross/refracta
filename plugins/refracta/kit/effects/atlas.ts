/** Draws a picture into a box, cropped to fill it, like object-fit: cover. */
export function cover(ctx: CanvasRenderingContext2D, image: ImageBitmap, x: number, y: number, w: number, h: number) {
  const k = Math.max(w / image.width, h / image.height);
  const [sw, sh] = [w / k, h / k];
  // Tall captures show their top, where the page begins.
  const top = image.height > image.width * 1.2 ? 0 : (image.height - sh) / 2;
  ctx.drawImage(image, (image.width - sw) / 2, top, sw, sh, x, y, w, h);
}

/** Pictures from another domain must allow CORS, or the GPU may not read them. */
export async function fetchImage(src: string): Promise<ImageBitmap> {
  const reply = await fetch(src);
  if (!reply.ok) throw new Error(`${src}: ${reply.status}`);
  return createImageBitmap(await reply.blob());
}

/** Hands the page its turn between heavy steps, so a tap never waits for all of them. */
export const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
