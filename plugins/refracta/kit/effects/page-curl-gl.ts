const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// Paper curling back at both ends. The middle stays transparent: underneath is the real picture.
const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D strip;
uniform vec2 frame;     // CSS px
uniform float ratio;    // canvas px per CSS px
uniform float zone;     // height of the fold
uniform vec2 ends;      // how much it folds above and below, 0 to 1
uniform vec2 offset;    // scroll
uniform vec2 at;        // top and height of the strip, in page px
uniform float wide;     // page width
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x / ratio, frame.y - gl_FragCoord.y / ratio);
  bool top = p.y < zone;
  float amount = top ? ends.x : ends.y;
  float s = top ? zone - p.y : p.y - (frame.y - zone);
  if (s <= 0.0 || amount <= 0.0) discard;
  float turn = asin(min(s / zone, 1.0));
  float reach = mix(s, turn * zone, amount);
  float y = offset.y + (top ? zone - reach : frame.y - zone + reach);
  // As it moves away, the sheet narrows a little.
  float depth = (1.0 - cos(turn)) * amount;
  float x = frame.x * 0.5 + (p.x - frame.x * 0.5) * (1.0 + 0.09 * depth);
  if (x < 0.0 || x > frame.x) { color = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float v = (y - at.x) / at.y;
  if (v < 0.0 || v >= 1.0) discard;
  float light = mix(1.0, 0.12 + 0.88 * cos(turn), amount);
  // A short reflection where the sheet starts to turn.
  light += 0.07 * amount * smoothstep(0.0, 0.25, turn) * (1.0 - smoothstep(0.25, 0.7, turn));
  color = vec4(texture(strip, vec2((x + offset.x) / wide, v)).rgb * light, 1.0);
}`;

/** Draws only when the picture moves. Returns how to stop, or nothing without WebGL2. */
export function createPageCurl(canvas: HTMLCanvasElement, box: HTMLElement, ready: (on: boolean) => void): (() => void) | undefined {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl || gl.isContextLost()) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = { frame: at("frame"), ratio: at("ratio"), zone: at("zone"), ends: at("ends"), offset: at("offset"), at: at("at"), wide: at("wide") };
  gl.enable(gl.SCISSOR_TEST);

  const strips = [...box.querySelectorAll("img")];
  const textures = new Map<HTMLImageElement, WebGLTexture | null>();
  let frame = 0;
  let stopped = false;

  /** Decodes off the main thread and only then uploads. */
  async function load(img: HTMLImageElement) {
    if (textures.has(img) || !img.complete || !img.naturalWidth) return;
    textures.set(img, null);
    const bitmap = await createImageBitmap(img).catch(() => null);
    if (!bitmap || stopped || !textures.has(img)) return bitmap?.close();
    const texture = gl!.createTexture();
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGB8, gl!.RGB, gl!.UNSIGNED_BYTE, bitmap);
    for (const [k, v] of [[gl!.TEXTURE_MIN_FILTER, gl!.LINEAR], [gl!.TEXTURE_MAG_FILTER, gl!.LINEAR], [gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE], [gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE]] as const) gl!.texParameteri(gl!.TEXTURE_2D, k, v);
    bitmap.close();
    textures.set(img, texture);
    wake();
  }

  function draw() {
    frame = 0;
    if (stopped || gl!.isContextLost()) return;
    const [w, h] = [box.clientWidth, box.clientHeight];
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2);
    const [cw, ch] = [Math.round(w * ratio), Math.round(h * ratio)];
    if (canvas.width !== cw || canvas.height !== ch) Object.assign(canvas, { width: cw, height: ch });
    // The scrollbar narrows the picture: the canvas must have exactly the same width.
    Object.assign(canvas.style, { width: `${w}px`, height: `${h}px` });
    gl!.viewport(0, 0, cw, ch);
    gl!.scissor(0, 0, cw, ch);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    const zone = Math.min(130, h * 0.2);
    const [x, y] = [box.scrollLeft, box.scrollTop];
    const ends = [Math.min(1, y / zone), Math.min(1, Math.max(0, box.scrollHeight - h - y) / zone)] as const;
    gl!.uniform2f(u.frame, w, h);
    gl!.uniform1f(u.ratio, ratio);
    gl!.uniform1f(u.zone, zone);
    gl!.uniform2f(u.ends, ...ends);
    gl!.uniform2f(u.offset, x, y);
    gl!.uniform1f(u.wide, box.scrollWidth);
    const reach = zone * Math.PI * 0.5;
    let complete = true;
    for (const img of strips) {
      const [top, tall] = [img.offsetTop, img.offsetHeight];
      const near = top < y + h * 1.5 + reach && top + tall > y - h * 0.5 - reach;
      if (!near) {
        const old = textures.get(img);
        if (old) gl!.deleteTexture(old);
        if (old !== null) textures.delete(img);
        continue;
      }
      void load(img);
      const texture = textures.get(img);
      const inside = top < y + h + reach && top + tall > y - reach;
      if (!texture) {
        if (inside) complete = false;
        continue;
      }
      gl!.bindTexture(gl!.TEXTURE_2D, texture);
      gl!.uniform2f(u.at, top, tall);
      const band = Math.ceil(zone * ratio);
      for (const bottom of [0, ch - band]) {
        gl!.scissor(0, bottom, cw, band);
        gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      }
    }
    // While a strip is missing, the CSS fade stays.
    ready(complete);
  }
  const wake = () => void (frame ||= requestAnimationFrame(draw));
  const lost = () => ready(false);
  const sizes = new ResizeObserver(wake);
  sizes.observe(box);
  strips.forEach((img) => img.addEventListener("load", wake));
  box.addEventListener("scroll", wake, { passive: true });
  canvas.addEventListener("webglcontextlost", lost);
  wake();
  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    sizes.disconnect();
    strips.forEach((img) => img.removeEventListener("load", wake));
    box.removeEventListener("scroll", wake);
    canvas.removeEventListener("webglcontextlost", lost);
    textures.forEach((x) => x && gl.deleteTexture(x));
    gl.deleteProgram(program);
    if (!gl.isContextLost()) {
      gl.scissor(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };
}
