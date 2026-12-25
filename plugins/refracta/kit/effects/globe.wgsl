// A globe of screens in one call: each instance is a curved plate stuck to the sphere.
const MAX: u32 = 60u;
const STEPS: u32 = 6u;
const FOV: f32 = 2.747;

struct Tile {
  // direction.xyz, half width
  at: vec4f,
  // half height, cell, colour (0 to 1), light (0 to 1)
  look: vec4f,
}
struct Scene {
  // sine and cosine of the rotation: yaw.xy, pitch.xy
  turn: vec4f,
  // aspect, distance, columns, rows
  view: vec4f,
  tiles: array<Tile, 60>,
}
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var sheet: texture_2d<f32>;
@group(0) @binding(2) var smooth_sampler: sampler;

struct Out {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
  @location(1) local: vec2f,
  @location(2) front: f32,
  @location(3) @interpolate(flat) id: u32,
}

fn turned(p: vec3f) -> vec3f {
  let t = scene.turn;
  let x = p.x * t.y + p.z * t.x;
  let z = -p.x * t.x + p.z * t.y;
  return vec3f(x, p.y * t.w - z * t.z, p.y * t.z + z * t.w);
}

@vertex fn vs_main(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  let tile = scene.tiles[i];
  let quad = v / 6u;
  var corner = array<vec2u, 6>(vec2u(0u, 0u), vec2u(1u, 0u), vec2u(0u, 1u), vec2u(0u, 1u), vec2u(1u, 0u), vec2u(1u, 1u));
  let g = vec2f(vec2u(quad % STEPS, quad / STEPS) + corner[v % 6u]) / f32(STEPS) * 2.0 - 1.0;
  let c = tile.at.xyz;
  let right = normalize(cross(vec3f(0.0, 1.0, 0.0), c));
  let up = cross(c, right);
  let half = vec2f(tile.at.w, tile.look.x);
  let p = turned(normalize(c + right * g.x * half.x + up * g.y * half.y));
  let away = scene.view.y - p.z;
  var out: Out;
  out.position = vec4f(p.x * FOV / scene.view.x, p.y * FOV, (away - 0.05) * 1.01, away);
  // The cell is square and the screen sits in its top left corner.
  let size = half / max(half.x, half.y);
  let cell = u32(tile.look.y);
  let columns = u32(scene.view.z);
  let inside = clamp(vec2f(g.x, -g.y) * 0.5 + 0.5, vec2f(0.006), vec2f(0.994)) * size;
  out.uv = (vec2f(f32(cell % columns), f32(cell / columns)) + inside) / scene.view.zw;
  out.local = g * half;
  // Whoever faces the camera gets light; the inner side stays almost black.
  out.front = dot(p, normalize(vec3f(0.0, 0.0, scene.view.y) - p));
  out.id = i;
  return out;
}

@fragment fn fs_main(in: Out) -> @location(0) vec4f {
  let tile = scene.tiles[in.id];
  let half = vec2f(tile.at.w, tile.look.x);
  let q = abs(in.local) - half + 0.018;
  let d = length(max(q, vec2f(0.0))) - 0.018;
  let cover = clamp(0.5 - d / max(fwidth(d), 1e-5), 0.0, 1.0);
  let image = textureSample(sheet, smooth_sampler, in.uv).rgb;
  if (cover <= 0.0) { discard; }
  if (in.front < 0.0) { return vec4f(vec3f(0.055), cover); }
  let gray = vec3f(dot(image, vec3f(0.2126, 0.7152, 0.0722)));
  let light = mix(0.16, 1.0, smoothstep(0.0, 0.75, in.front)) * tile.look.w;
  return vec4f(mix(gray, image, tile.look.z) * light, cover);
}
