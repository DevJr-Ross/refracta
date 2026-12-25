import { palette, toRGB } from "../engine/palette";
import type { CreateRenderer } from "../engine/renderer";
import { breathe, cover, fetchImage } from "./atlas";
import { PITCH, SHEET, type Marquee } from "./marquee";

const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// For each pixel: which point of the flat rows it would be without distortion, and which picture is there.
// Near the edges several readings are added along x. The difference between the outer and the inner half
// says where light bends: accent or glow comes in there, and never another colour.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float unit, time, enter, mono, wide; uniform vec3 offsets, accent, glow, shine, paper; uniform sampler2D sheet;
out vec4 color;
const int TAPS = 16;
const float PITCH = ${SHEET.pitch}.0;

vec3 read(vec2 at) {
  float row = floor(at.y / PITCH + 1.5);
  if (row < 0.0 || row > 2.0) return paper;
  float shift = row < 0.5 ? offsets.x : row < 1.5 ? offsets.y : offsets.z;
  vec3 c = textureLod(sheet, vec2((at.x - shift) / wide + 0.5, (at.y + 1.5 * PITCH) / (PITCH * 3.0)), 0.0).rgb;
  return mix(c, vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), mono);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) - size * 0.5;
  float reach = abs(p.x) / (size.x * 0.5);
  float tall = abs(p.y) / size.y;
  float side = sign(p.x);
  // On entering, the pictures start very close and move back, with a wave that crosses them and calms down.
  float away = 1.0 - enter;
  float melt = max(smoothstep(0.46, 1.0, reach), away * 0.7 * smoothstep(0.0, 0.5, reach + 0.25));
  p /= unit * (1.0 + 2.6 * away * away);
  if (away > 0.001) {
    float far = length(p) + 1.0;
    float ripple = sin(far * 0.011 - enter * 10.0) * away * smoothstep(0.0, 260.0, far);
    p += p / far * ripple * 92.0;
    p.y += sin(p.x * 0.0065 + enter * 5.0) * 64.0 * away;
  }
  vec2 at = vec2(p.x, p.y / (1.0 + 0.85 * pow(reach, 2.6)));
  at.x -= side * melt * melt * 132.0;
  at += melt * 6.3 * vec2(sin(p.y * 0.012 + time * 0.9), sin(p.x * 0.009 - time * 0.7));

  if (melt < 0.002) {
    color = vec4(read(at), 1.0);
  } else {
    vec3 light = vec3(0.0); float bend = 0.0;
    float spread = melt * 100.0;
    float jitter = 0.6 * (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5);
    for (int i = 0; i < TAPS; i++) {
      float t = (float(i) + 0.5 + jitter) / float(TAPS) - 0.5;
      vec3 s = read(at + vec2(t * spread * side, t * spread * 0.16));
      light += s;
      bend += dot(s, vec3(0.3333)) * t;
    }
    light /= float(TAPS);
    float turn = bend / float(TAPS) * 9.0 * melt;
    vec3 c = mix(light, shine * light, melt * 0.8);
    c = mix(c, accent, clamp(turn, 0.0, 0.82));
    color = vec4(mix(c, glow, clamp(-turn, 0.0, 0.88)), 1.0);
  }
  float fade = smoothstep(1.0, 0.93, reach) * smoothstep(0.0, 0.05, 0.5 - tall);
  color *= fade * smoothstep(0.0, 0.22, enter);
}`;

/** The three rows in one picture, with gaps and corners already in it. It repeats sideways. */
async function drawSheet(rows: readonly (readonly string[])[], scale: number, paper: string): Promise<HTMLCanvasElement> {
  const columns = Math.max(...rows.map((r) => r.length));
  const { card: [w, h], gap, step, pitch, radius, shift } = SHEET;
  const canvas = document.createElement("canvas");
  canvas.width = columns * step * scale;
  canvas.height = SHEET.rows * pitch * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, columns * step, SHEET.rows * pitch);
  ctx.imageSmoothingQuality = "high";
  const images = await Promise.all(rows.map((row) => Promise.all(row.map(fetchImage))));
  for (let r = 0; r < SHEET.rows; r++) {
    const row = images[r % images.length]!;
    for (let c = 0; c <= columns; c++) {
      // The shifted row leaves on one side and comes back on the other.
      const x = (c - 1 + shift[r]!) * step + gap / 2;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, r * pitch + gap / 2, w, h, radius);
      ctx.clip();
      cover(ctx, row[((c - 1 + columns) % columns) % row.length]!, x, r * pitch + gap / 2, w, h);
      ctx.restore();
    }
    await breathe();
  }
  images.flat().forEach((image) => image.close());
  return canvas;
}

export interface MarqueeLook { readonly rows: readonly (readonly string[])[]; readonly mono: boolean }

export const createFor = (marquee: Marquee, { rows, mono }: MarqueeLook): CreateRenderer => async (canvas) => {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error("No WebGL2");
  await breathe();
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // Compiles in parallel where the browser allows, so the page is not held.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const dense = (canvas.getBoundingClientRect().height * PITCH * Math.min(devicePixelRatio, 1.5)) / SHEET.pitch > 1.2;
  const colours = palette(canvas);
  const sheet = await drawSheet(rows, dense ? 2 : 1, getComputedStyle(canvas).getPropertyValue("--rf-paper").trim() || "#fff");
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Invalid shader");
  gl.useProgram(program);
  await breathe();
  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, unit, time, offsets, enter] = ["size", "unit", "time", "offsets", "enter"].map(at);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  await breathe();
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const)
    gl.texParameteri(gl.TEXTURE_2D, key, value);

  gl.uniform1f(at("mono"), mono ? 1 : 0);
  gl.uniform1f(at("wide"), SHEET.step * Math.max(...rows.map((r) => r.length)));
  for (const name of ["accent", "glow", "shine"] as const) gl.uniform3f(at(name), ...colours[name]);
  gl.uniform3f(at("paper"), ...toRGB(getComputedStyle(canvas).getPropertyValue("--rf-paper").trim() || "#fff"));

  let scale = 1;
  let pixels = 1;
  let last = 0;
  return {
    lost: new Promise((resolve) => canvas.addEventListener("webglcontextlost", resolve, { once: true })),
    resize(w, h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      scale = (h * PITCH) / SHEET.pitch;
      pixels = h / Math.max(1, canvas.clientHeight);
      gl.uniform2f(size!, w, h);
      gl.uniform1f(unit!, scale);
    },
    draw(seconds) {
      marquee.advance(Math.min(0.05, Math.max(0, seconds - last)));
      last = seconds;
      const [a, b, c] = marquee.offset.map((o) => (o * pixels) / scale);
      gl.uniform3f(offsets!, a!, b!, c!);
      gl.uniform1f(time!, seconds);
      gl.uniform1f(enter!, marquee.enter.value);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
};
