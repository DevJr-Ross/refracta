import { palette, toRGB } from "../engine/palette";
import { snapshot } from "./snapshot";

const VERTEX = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

// An arc of light is born at the button and rises. Ahead of it the message can still be read, bent and with its colours parting;
// inside it there is nothing; behind it the confirmation comes into focus, the same light clinging to the edges until it fades.
const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 size; uniform float scale, time, charge, wave, glow, radius, tint; uniform vec3 accent, back; uniform vec4 knob; uniform sampler2D before, after;
out vec4 color;

// With integers: the sine version gives different values in one cell and leaves cuts in the light.
float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 4096) * uvec2(1597334677u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334677u; n ^= n >> 15; n *= 2246822519u;
  return float(n >> 8) / 16777216.0;
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float bell(float x, float at, float wide) { float d = (x - at) / wide; return exp(-d * d); }
float box(vec2 p, vec2 half_, float r) { vec2 q = abs(p) - half_ + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

// The button stays out of the bend: where it is, you see the window's background.
vec3 page(sampler2D sheet, vec2 at, float bare) {
  vec2 half_ = knob.zw * 0.5;
  return bare > 0.5 && box(at - knob.xy - half_, half_ + 1.5, half_.y) < 0.0 ? back : texture(sheet, at / size).rgb;
}

// Reads with blur, red and blue arriving from opposite sides.
vec3 lens(sampler2D sheet, vec2 at, vec2 split, float blur, float bare) {
  vec3 sum = vec3(0.0); float turn = hash(gl_FragCoord.xy * 3.0) * 6.283;
  for (int i = 0; i < 14; i++) {
    float a = float(i) * 2.39996 + turn, r = sqrt((float(i) + 0.5) / 14.0) * blur;
    vec2 o = vec2(cos(a), sin(a) * 0.7) * r;
    sum += vec3(page(sheet, at + o + split, bare).r, page(sheet, at + o, bare).g, page(sheet, at + o - split, bare).b);
  }
  return sum / 14.0;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  vec2 mid = size * 0.5, from = vec2(knob.x + knob.z * 0.5, knob.y + knob.w * 0.5);
  float tall = size.y, low = smoothstep(0.1, 1.0, p.y / tall);

  // Distance to the button, narrower towards the top, with the edge of the wave rippling.
  vec2 d = p - from; d.x *= 0.86 * tall / size.x; d.y *= 0.92;
  float band = tall * 0.25;
  float front = (length(d) - wave * tall * 1.75 + (sin(p.x * 0.012 + time * 1.7) + 0.6 * sin(p.x * 0.021 - time * 1.1)) * 16.0 * (1.0 - wave)) / band + 1.1 * (1.0 - smoothstep(0.0, 0.12, wave));
  float on = step(0.0001, wave);
  float s = on > 0.5 ? front : 9.0;

  // Ahead: everything shrinks a little towards the button.
  float push = charge + bell(s, 0.7, 0.9) * on;
  vec2 at = mid + (p - mid) * (1.0 + 0.035 * push * low + 0.012 * push);
  at.y -= 9.0 * charge * (1.0 - 0.5 * low);
  at.y += (p.x - mid.x) * 0.018 * charge * low;
  at += vec2(sin(p.y * 0.021 + time * 2.0), cos(p.x * 0.013 - time * 1.6)) * push * 1.6;
  float torn = charge * (0.5 + 2.0 * low) + bell(s, 0.75, 0.6) * 9.0 * on;
  vec3 old = lens(before, at, vec2(torn, torn * 0.35), 0.35 * charge * low + 15.0 * (1.0 - smoothstep(0.15, 1.35, s)) * on, 1.0);
  // Behind: the confirmation arrives blurred and settles.
  float haze = smoothstep(-3.6, -1.1, s);
  vec3 fresh = lens(after, p + vec2(0.0, 7.0 * haze), vec2(haze * 6.0, haze * 2.0), 13.0 * haze, 1.0);
  vec3 empty = vec3(0.075, 0.07, 0.085);
  float keep = smoothstep(0.1, 1.0, s), come = 1.0 - smoothstep(-2.6, -1.2, s);
  vec3 c = mix(mix(empty, fresh, come * on), old, on > 0.5 ? keep : 1.0);

  // The arc: pink and white on one side, orange, blue and teal on the other.
  float side = smoothstep(-0.42, 0.42, (p.x - from.x) / size.x + (noise(p * 0.006 + time * 0.3) - 0.5) * 0.35);
  vec3 left = vec3(0.8, 0.2, 0.58) * bell(s, 0.5, 0.3) + vec3(0.78, 0.7, 0.76) * bell(s, 0.14, 0.2) + vec3(0.46, 0.34, 0.74) * bell(s, -0.22, 0.32) + vec3(0.22, 0.09, 0.3) * bell(s, -0.9, 0.55);
  vec3 right = vec3(0.8, 0.44, 0.24) * bell(s, 0.5, 0.28) + vec3(0.76, 0.72, 0.78) * bell(s, 0.16, 0.19) + vec3(0.38, 0.52, 0.78) * bell(s, -0.18, 0.28) + vec3(0.1, 0.4, 0.48) * bell(s, -0.66, 0.38) + vec3(0.24, 0.18, 0.06) * bell(s, -1.2, 0.42);
  vec3 light = mix(left, right, side) * on;

  // Light clinging to the edges the wave has passed.
  float edge = -box(p - mid, mid, radius);
  float round = atan(p.y - mid.y, p.x - mid.x);
  float swell = smoothstep(0.25, 0.85, noise(vec2(cos(round), sin(round)) * 1.7 + 5.0 + time * 0.35));
  float rim = exp(-edge / (2.0 + 26.0 * swell)) * (0.25 + 0.65 * swell) + exp(-edge / 1.4) * 0.4;
  vec3 hue = 0.5 + 0.5 * cos(round * 2.0 + time * 1.3 + vec3(0.0, 2.1, 4.2));
  hue = mix(hue, vec3(0.72, 0.56, 0.95), 0.3);
  light += hue * rim * glow * (on > 0.5 ? 1.0 - smoothstep(-0.6, 0.3, s) : 0.0);

  // Before the wave, light already gathers under the button.
  float pool = exp(-max(0.0, tall - p.y) / 62.0) * charge * (1.0 - smoothstep(0.0, 0.25, wave));
  light += mix(vec3(0.42, 0.14, 0.46), vec3(0.1, 0.42, 0.36), noise(vec2(p.x * 0.009 - time * 0.4, 2.0))) * pool;

  // Sparks.
  vec2 grid = p / 17.0 + vec2(0.0, time * 0.9), cell = floor(grid);
  vec2 spot = vec2(hash(cell), hash(cell + 7.0)) * 0.7 + 0.15;
  float blink = pow(0.5 + 0.5 * sin(time * 7.0 + hash(cell + 3.0) * 6.283), 3.0) * step(0.62, hash(cell + 11.0));
  float spark = (1.0 - smoothstep(0.02, 0.075, length(fract(grid) - spot))) * blink;
  light += spark * (charge * smoothstep(0.5, 0.95, p.y / tall) + on * glow * (1.0 - smoothstep(-0.4, 0.4, s)) * 0.55) * 0.8;

  light = mix(light, mix(accent, vec3(1.0), 0.25) * dot(light, vec3(0.4)), tint);
  c = 1.0 - (1.0 - clamp(c, 0.0, 1.0)) * (1.0 - clamp(light, 0.0, 1.0));

  // The button stays put: only its text changes, and its ends catch the light.
  vec2 half_ = knob.zw * 0.5;
  float inside = box(p - from, half_, half_.y);
  float turn = smoothstep(0.45, 0.62, wave), soft = 5.0 * (1.0 - abs(turn * 2.0 - 1.0)) * on;
  vec3 pill = mix(lens(before, p, vec2(0.0), soft, 0.0), lens(after, p, vec2(0.0), soft, 0.0), turn * on);
  float ends = smoothstep(0.55, 1.0, abs(p.x - from.x) / half_.x) * max(charge * (1.0 - wave), glow);
  pill -= ends * mix(vec3(0.22, 0.0, 0.2), vec3(0.03, 0.2, 0.02), step(from.x, p.x)) * (0.6 + 0.4 * sin(time * 2.0));
  c = mix(pill, c, smoothstep(-0.6, 0.6, inside));
  color = vec4(c, 1.0);
}`;

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export interface SendWave {
  /** The message is on its way: the window contracts and waits. */
  hold(): void;
  /** Accepted: the wave rises and shows what is in the window now. */
  release(): void;
  /** Refused: everything returns to its place. */
  back(): void;
  dispose(): void;
}

/** The effect of sending. Throws without WebGL2, and then the window changes without it. The panel needs one [data-knob] button. */
export function createSendWave(panel: HTMLElement, { tint = 0 }: { /** 0: its own colours. 1: your accent. */ tint?: number } = {}): SendWave {
  const canvas = document.createElement("canvas");
  canvas.className = "rf-mail-wave";
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.skip = "";
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) throw new Error("No WebGL2");
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  let at: Record<string, WebGLUniformLocation | null> | undefined;
  let frame = 0;
  let stage: "idle" | "hold" | "wave" | "back" = "idle";
  let since = 0;
  let start = 0;
  let charge = 0;
  let last = 0;
  const scale = Math.min(devicePixelRatio || 1, 2);

  const load = (unit: number, image: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, key, value);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    stage = "idle";
    charge = 0;
    canvas.remove();
    delete panel.dataset.wave;
  };
  const draw = (now: number) => {
    // The first frame may carry a time earlier than the start.
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    const t = Math.max(0, (now - since) / 1000);
    let wave = 0;
    let glow = 0;
    if (stage === "hold") charge += (1 + 0.08 * Math.sin(now * 0.006) - charge) * (1 - Math.exp(-6.5 * dt));
    if (stage === "back") charge *= Math.exp(-11 * dt);
    if (stage === "wave") {
      wave = Math.max(0.0002, ease(Math.min(1, t / 1.45)));
      charge *= Math.exp(-5 * dt);
      glow = Math.min(1, wave * 1.6) * (1 - Math.min(1, Math.max(0, (t - 1.35) / 1.5)) ** 0.8);
    }
    if ((stage === "back" && charge < 0.01) || (stage === "wave" && t > 2.9) || gl.isContextLost()) return stop();
    gl.uniform1f(at!.time!, (now - start) / 1000);
    gl.uniform1f(at!.charge!, charge);
    gl.uniform1f(at!.wave!, wave);
    gl.uniform1f(at!.glow!, glow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frame = requestAnimationFrame(draw);
  };

  return {
    hold() {
      if (!at) {
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "Invalid shader");
        gl.useProgram(program);
        at = Object.fromEntries(["size", "scale", "time", "charge", "wave", "glow", "radius", "tint", "accent", "back", "knob", "before", "after"].map((n) => [n, gl.getUniformLocation(program, n)]));
      }
      cancelAnimationFrame(frame);
      const image = snapshot(panel, scale);
      canvas.width = image.width;
      canvas.height = image.height;
      gl.viewport(0, 0, image.width, image.height);
      load(0, image);
      load(1, image);
      const box = panel.getBoundingClientRect();
      const knob = panel.querySelector("[data-knob]")!.getBoundingClientRect();
      gl.uniform1i(at.before!, 0);
      gl.uniform1i(at.after!, 1);
      gl.uniform2f(at.size!, box.width, box.height);
      gl.uniform1f(at.scale!, scale);
      gl.uniform1f(at.radius!, parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 0);
      gl.uniform1f(at.tint!, tint);
      gl.uniform3f(at.accent!, ...palette(panel).accent);
      gl.uniform3f(at.back!, ...toRGB(getComputedStyle(panel).backgroundColor));
      gl.uniform4f(at.knob!, knob.left - box.left, knob.top - box.top, knob.width, knob.height);
      panel.append(canvas);
      panel.dataset.wave = "";
      stage = "hold";
      start = since = last = performance.now();
      draw(last);
    },
    release() {
      if (stage !== "hold") return;
      load(1, snapshot(panel, scale));
      stage = "wave";
      since = performance.now();
    },
    back() {
      if (stage === "hold") stage = "back";
    },
    dispose() {
      stop();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
