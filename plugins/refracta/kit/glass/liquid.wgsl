// Liquid glass in one pass. Each card is a rounded rectangle; a smooth union of them all
// gives a single surface, which melts when two come close.
const MAX: u32 = 12u;

struct Scene {
  size: vec2f,
  pixel: f32,
  time: f32,
  light: vec2f,
  corner: f32,
  count: f32,
  accent: vec3f,
  glow: vec3f,
  shine: vec3f,
  night: vec3f,
  // centre.xy, half.xy
  box: array<vec4f, 12>,
  // melt, opacity
  melt: array<vec4f, 12>,
}
@group(0) @binding(0) var<uniform> scene: Scene;

fn rounded(p: vec2f, half: vec2f, r: f32) -> f32 {
  let q = abs(p) - half + r;
  return length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

fn surface(p: vec2f) -> f32 {
  var d = 1e4;
  for (var i = 0u; i < u32(scene.count); i++) {
    let b = scene.box[i];
    let m = scene.melt[i];
    let one = rounded(p - b.xy, b.zw, min(scene.corner, min(b.z, b.w))) + (1.0 - m.y) * 40.0;
    let k = max(m.x, 1.0);
    let h = clamp(0.5 + 0.5 * (d - one) / k, 0.0, 1.0);
    d = mix(d, one, h) - k * h * (1.0 - h);
  }
  return d;
}

// What is behind the glass: the night colour with three slow patches of light from the palette.
fn sky(p: vec2f) -> vec3f {
  let u = p / scene.size.y;
  let wide = scene.size.x / scene.size.y;
  let t = scene.time * 0.12;
  let a = length(u - vec2f(wide * (0.22 + 0.08 * sin(t)), 0.3 + 0.12 * cos(t * 1.3)));
  let b = length(u - vec2f(wide * (0.78 + 0.07 * cos(t * 0.9)), 0.68 + 0.1 * sin(t * 1.1)));
  let c = length(u - scene.light / scene.size.y);
  return scene.night + scene.accent * 0.26 * exp(-a * a * 5.5) + scene.glow * 0.085 * exp(-b * b * 7.0) + scene.accent * 0.12 * exp(-c * c * 14.0);
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let p = uv * scene.size;
  let d = surface(p);
  let behind = sky(p);
  let shade = 0.35 * exp(-max(d, 0.0) / 26.0);
  var color = behind * (1.0 - shade);
  let cover = clamp(0.5 - d / scene.pixel, 0.0, 1.0);
  if (d < -26.0) {
    // Far from the edge glass is flat: no normal, no refraction, no work.
    color = behind * 1.1 + vec3f(0.035);
  } else if (cover > 0.0) {
    let e = 1.5;
    let g = vec2f(surface(p + vec2f(e, 0.0)) - surface(p - vec2f(e, 0.0)), surface(p + vec2f(0.0, e)) - surface(p - vec2f(0.0, e)));
    let n = g / max(length(g), 1e-4);
    // A 22 px bevel: bends light at the edge and leaves the centre clean, where the text is.
    let bevel = clamp(1.0 + d / 22.0, 0.0, 1.0);
    let bend = -n * bevel * bevel * 90.0;
    let seen = vec3f(sky(p + bend * 0.92).r, sky(p + bend).g, sky(p + bend * 1.08).b);
    let away = normalize(scene.light - p + vec2f(0.01));
    let facing = 0.5 + 0.5 * dot(n, away);
    let rim = exp(-abs(d + 1.2) / 1.1);
    var glass = seen * (1.1 + 1.1 * bevel * bevel) + vec3f(0.035);
    glass += scene.shine * rim * (0.14 + 0.5 * facing * facing);
    glass += mix(scene.accent, scene.glow, facing) * pow(bevel, 3.0) * 0.09;
    color = mix(color, glass, cover);
  }
  let grain = fract(sin(dot(uv * scene.size, vec2f(12.9898, 78.233))) * 43758.5453) - 0.5;
  return vec4f(color + grain / 255.0, 1.0);
}
