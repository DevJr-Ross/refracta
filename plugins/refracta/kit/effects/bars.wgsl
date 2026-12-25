// Nine bars in a pyramid, from night to shine, like fluted glass lit from below.
struct Scene {
  size: vec2f,
  time: f32,
  // from 0 to 1; negative without a mouse
  pointer: f32,
  // heights of the nine bars, four per vector
  accent: vec3f,
  glow: vec3f,
  shine: vec3f,
  night: vec3f,
  bars: array<vec4f, 3>,
}
@group(0) @binding(0) var<uniform> scene: Scene;

fn ramp(t: f32) -> vec3f {
  var c = mix(scene.night, scene.accent, smoothstep(0.0, 0.44, t));
  c = mix(c, scene.glow, smoothstep(0.44, 0.72, t));
  return mix(c, scene.shine, smoothstep(0.72, 1.0, t));
}

fn height(i: i32) -> f32 {
  let k = u32(clamp(i, 0, 8));
  return scene.bars[k / 4u][k % 4u];
}

@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let across = uv.x * 9.0;
  let i = i32(floor(across));
  let inside = fract(across) - 0.5;
  // Each flute pulls the light to one side, like a lens.
  let bend = inside * inside * 0.10 + inside * 0.05;
  let up = 1.0 - uv.y;
  let t = 1.0 - (up + bend) / max(height(i) * 0.92, 0.01);
  var color = ramp(clamp(t, 0.0, 1.0));
  // A bright edge on one side, shadow on the other.
  let edge = fwidth(across);
  color *= 1.0 - 0.30 * smoothstep(0.30, 0.5, inside);
  color += color * 0.35 * smoothstep(0.5 - edge * 2.5, 0.5, -inside);
  if (scene.pointer >= 0.0) {
    let d = uv.x - scene.pointer;
    color += color * 0.16 * exp(-d * d * 60.0);
  }
  let grain = fract(sin(dot(floor(uv * scene.size) + fract(floor(scene.time * 12.0) * 0.137) * 61.0, vec2f(12.9898, 78.233))) * 43758.5453) - 0.5;
  color += grain * 0.52 * 0.22 * smoothstep(0.0, 0.25, dot(color, vec3f(0.3333)));
  return vec4f(color, 1.0);
}
