/** Draws a small panel into a canvas, element by element, so an effect can bend it. Knows only what a simple window uses: backgrounds, lines, text, fields and SVG strokes. */
export function snapshot(root: HTMLElement, scale: number): HTMLCanvasElement {
  const area = root.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(scale, 0, 0, scale, -area.left * scale, -area.top * scale);

  // No empty corners: the window rounds them.
  ctx.fillStyle = getComputedStyle(root).backgroundColor;
  ctx.fillRect(area.left, area.top, area.width, area.height);

  const font = (s: CSSStyleDeclaration) => {
    ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
  };
  const write = (text: string, x: number, top: number, height: number) => {
    const m = ctx.measureText(text);
    ctx.fillText(text, x, top + (height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
  };
  /** Word by word, each where the browser put it. */
  const words = (node: Text) => {
    const range = document.createRange();
    for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const boxes = range.getClientRects();
      if (boxes.length === 1) write(word, boxes[0]!.left, boxes[0]!.top, boxes[0]!.height);
      else for (let i = 0; i < word.length; i++) {
        // A word broken in half for being longer than the line.
        range.setStart(node, index + i);
        range.setEnd(node, index + i + 1);
        const b = range.getBoundingClientRect();
        write(word[i]!, b.left, b.top, b.height);
      }
    }
  };
  const field = (el: HTMLInputElement | HTMLTextAreaElement, s: CSSStyleDeclaration, box: DOMRect) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.left, box.top, box.width, box.height);
    ctx.clip();
    // A copy with the same text tells where each line starts.
    const copy = document.createElement("div");
    const area = el instanceof HTMLTextAreaElement;
    copy.textContent = el.value || el.placeholder;
    copy.style.cssText = `position:fixed;left:${box.left}px;top:${box.top - (area ? el.scrollTop : 0)}px;width:${box.width}px;box-sizing:border-box;padding:${s.padding};font:${s.font};letter-spacing:${s.letterSpacing};line-height:${area ? s.lineHeight : `${box.height}px`};white-space:${area ? "pre-wrap" : "pre"};overflow-wrap:break-word;visibility:hidden`;
    el.parentElement!.append(copy);
    if (!el.value) ctx.globalAlpha = 0.6;
    if (copy.firstChild) words(copy.firstChild as Text);
    copy.remove();
    ctx.restore();
  };

  const visit = (el: Element) => {
    const s = getComputedStyle(el);
    const box = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || el.hasAttribute("data-skip")) return;
    if (box.width > 1 && box.height > 1) {
      if (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent") {
        ctx.fillStyle = s.backgroundColor;
        ctx.beginPath();
        ctx.roundRect(box.left, box.top, box.width, box.height, Math.min(parseFloat(s.borderTopLeftRadius) || 0, box.height / 2));
        ctx.fill();
      }
      // Loose lines only; borders all around share the background colour.
      const line = parseFloat(s.borderTopWidth) ? 0 : parseFloat(s.borderBottomWidth);
      if (line) {
        ctx.fillStyle = s.borderBottomColor;
        ctx.fillRect(box.left, box.bottom - line, box.width, line);
      }
    }
    ctx.fillStyle = ctx.strokeStyle = s.color;
    font(s);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) return field(el, s, box);
    if (el instanceof SVGSVGElement) {
      const k = box.width / el.viewBox.baseVal.width;
      ctx.save();
      ctx.translate(box.left, box.top);
      ctx.scale(k, k);
      ctx.lineWidth = parseFloat(el.getAttribute("stroke-width") ?? "1");
      ctx.lineCap = ctx.lineJoin = "round";
      for (const path of el.querySelectorAll("path")) ctx.stroke(new Path2D(path.getAttribute("d")!));
      ctx.restore();
      return;
    }
    for (const child of el.childNodes) {
      if (child instanceof Element) visit(child);
      else if (child instanceof Text && box.width > 1) {
        ctx.fillStyle = s.color;
        font(s);
        words(child);
      }
    }
  };
  visit(root);
  return canvas;
}
