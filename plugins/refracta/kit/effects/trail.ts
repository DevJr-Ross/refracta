const CELL = 14;
const LIFE = 800;
const REACH = 3;
/** Almost all zeros and ones; now and then, a sign. */
const SIGNS = "#$%&*+<>/=";
const SIGN_SHARE = 0.16;
/** Old terminal green in the middle of the trail, black at its edges. */
const GREEN = [34, 160, 72] as const;
/** What it never touches: text, controls, pictures, objects and dark areas. */
const BUSY = "p,h1,h2,h3,h4,a,button,label,li,dl,span,figure,img,svg,canvas,input,textarea,dialog,nav,[role=region],[data-no-trail],.rf-dark,.rf-glass,.rf-stage,.rf-phone,.rf-orbit,.rf-laptop,.rf-reader";

export interface TrailOptions { /** Colour in the middle of the trail, 0 to 255. */ readonly color?: readonly [number, number, number]; /** More selectors to stay away from. */ readonly avoid?: string }

interface Mark { x: number; y: number; born: number; near: number; force: number; color: string; sign: string; beat: number }

const inkOf = (colour: readonly number[]) => (near: number) => {
  const k = Math.min(1, Math.max(0, (near - 0.25) / 0.35));
  return `rgb(${colour.map((c) => Math.round(c * k)).join(" ")})`;
};

/** A trail of letters behind the mouse, only over empty paper. Returns the function that turns it off. */
export function createTrail(first: PointerEvent, { color = GREEN, avoid }: TrailOptions = {}): () => void {
  const ink = inkOf(color);
  const busy = avoid ? `${BUSY},${avoid}` : BUSY;
  const canvas = document.createElement("canvas");
  canvas.className = "rf-trail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d")!;
  const marks = new Map<string, Mark>();
  let frame = 0;
  let last = { x: first.clientX, y: first.clientY };
  let scale = 1;

  const fit = () => {
    scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
  };
  const free = (x: number, y: number) => {
    // The centre and the four corners: a letter never touches text.
    for (const [dx, dy] of [[0, 0], [-CELL, -CELL], [CELL, -CELL], [-CELL, CELL], [CELL, CELL]] as const) {
      const under = document.elementFromPoint(x + dx, y + dy);
      if (!under || under.closest(busy)) return false;
    }
    return true;
  };
  const draw = (now: number) => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.font = `600 ${CELL - 1}px ${getComputedStyle(document.body).getPropertyValue("--rf-font-mono") || "monospace"}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const [key, m] of marks) {
      const left = 1 - (now - m.born) / LIFE;
      if (left <= 0) {
        marks.delete(key);
        continue;
      }
      ctx.globalAlpha = Math.min(1, left * 1.6) * (0.4 + 0.45 * m.force);
      ctx.fillStyle = m.color;
      // Zeros and ones swap while they fade.
      ctx.fillText(m.sign || (Math.floor((now - m.born) / m.beat) % 2 ? "1" : "0"), m.x, m.y);
    }
    frame = marks.size ? requestAnimationFrame(draw) : 0;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const to = { x: event.clientX, y: event.clientY };
    const far = Math.hypot(to.x - last.x, to.y - last.y);
    const steps = Math.min(12, Math.ceil(far / CELL));
    for (let i = 1; i <= steps; i++) {
      const [x, y] = [last.x + ((to.x - last.x) * i) / steps, last.y + ((to.y - last.y) * i) / steps];
      for (let dx = -REACH; dx <= REACH; dx++) for (let dy = -REACH; dy <= REACH; dy++) {
        const near = 1 - Math.hypot(dx, dy) / (REACH + 0.6);
        if (near <= 0) continue;
        const [cx, cy] = [Math.round(x / CELL + dx) * CELL, Math.round(y / CELL + dy) * CELL];
        const key = `${cx},${cy}`;
        const old = marks.get(key);
        if (old) {
          // Born at the edge and the mouse came near: it joins the middle of the trail.
          if (near > old.near) Object.assign(old, { near, color: ink(near), force: Math.max(old.force, near) });
          continue;
        }
        if (Math.random() > near * 0.75 || !free(cx, cy)) continue;
        marks.set(key, { x: cx, y: cy, born: performance.now(), near, force: near * Math.min(1, 0.35 + far / 60), color: ink(near), beat: 90 + Math.random() * 260,
          sign: Math.random() < SIGN_SHARE ? SIGNS[Math.floor(Math.random() * SIGNS.length)]! : "" });
      }
    }
    last = to;
    if (marks.size) frame ||= requestAnimationFrame(draw);
  };
  // The letters are fixed to the screen: with scroll they would land on text.
  const clear = () => {
    if (!marks.size) return;
    marks.clear();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  fit();
  addEventListener("resize", fit);
  addEventListener("scroll", clear, { passive: true });
  addEventListener("pointermove", move, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", fit);
    removeEventListener("scroll", clear);
    removeEventListener("pointermove", move);
    canvas.remove();
  };
}
