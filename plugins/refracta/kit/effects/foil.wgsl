// Holographic film. Each instance is a card, with the same perspective as CSS.
struct Card {
  // centre.xy, half.xy, in px
  box: vec4f,
  // rotation x and y in radians, place on screen (0 to 1), seed
  pose: vec4f,
}
struct Scene {
  size: vec2f,
  perspective: f32,
  corner: f32,
  accent: vec3f,
  glow: vec3f,
  shine: vec3f,
  night: vec3f,
  cards: array<Card, 12>,
}
@group(0) @binding(0) var<uniform> scene: Scene;

struct Out {
  @builtin(position) position: vec4f,
  @location(0) local: vec2f,
  @location(1) @interpolate(flat) id: u32,
}

@vertex fn vs_main(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> Out {
  let card = scene.cards[i];
  var corners = array<vec2f, 6>(vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0), vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0));
  // One px of slack for the soft edge.
  let p = corners[v] * (card.box.zw + 1.0);
  let a = card.pose.x;
  let b = card.pose.y;
  let z1 = -p.x * sin(b);
  let turned = vec3f(p.x * cos(b), p.y * cos(a) - z1 * sin(a), p.y * sin(a) + z1 * cos(a));
  let w = (scene.perspective - turned.z) / scene.perspective;
  let c = card.box.xy / scene.size * 2.0 - 1.0;
  let o = turned.xy / scene.size * 2.0;
  var out: Out;
  out.position = vec4f((c.x * w + o.x), -(c.y * w + o.y), 0.5 * w, w);
  out.local = p;
  out.id = i;
  return out;
}

@fragment fn fs_main(in: Out) -> @location(0) vec4f {
  let card = scene.cards[in.id];
  let half = card.box.zw;
  let q = abs(in.local) - half + scene.corner;
  let d = length(max(q, vec2f(0.0))) + min(max(q.x, q.y), 0.0) - scene.corner;
  let cover = clamp(0.5 - d / max(fwidth(d), 1e-4), 0.0, 1.0);
  if (cover <= 0.0) { discard; }
  let seed = card.pose.w;
  // Viewing angle: the card's tilt plus its passage through the screen.
  let view = vec2f(card.pose.y, -card.pose.x) * 3.2 + vec2f(0.35, 0.9) * (card.pose.z - 0.5) * 2.2;
  let p = in.local / half.y;

  // A rosette engraved in the top corner: seen only where light touches it.
  let r = p - vec2f(half.x / half.y - 0.62, -0.36);
  let len = length(r);
  let turn = atan2(r.y, r.x);
  let petals = 5.0 + seed;
  let wave = len * 34.0 + 3.2 * sin(turn * petals + len * (5.0 + seed)) - 2.4 * sin(turn * petals - len * 7.0);
  let edge = max(fwidth(wave), 1e-4);
  let line = 1.0 - smoothstep(0.32, 0.32 + min(edge, 0.6), abs(sin(wave * 0.5)));
  let rosette = line * (1.0 - smoothstep(0.62, 1.05, len));

  // Interference: colour runs with angle and relief.
  let phase = dot(p, vec2f(0.62, 0.42)) + dot(view, vec2f(0.9, 0.7)) + rosette * 0.33 + seed * 0.17;
  let band = 0.5 + 0.5 * cos(phase * 3.6);
  let hue = 0.5 + 0.5 * cos(phase * 5.1 + 1.3);
  var film = mix(scene.accent, scene.glow, smoothstep(0.35, 0.9, hue));
  film = mix(film, scene.shine, smoothstep(0.82, 1.0, band) * 0.7);

  // A flash that crosses the card with the tilt.
  let sweep = dot(p, normalize(vec2f(1.0, 0.55))) - view.x * 1.1 - view.y * 0.5 - 0.35;
  let glare = exp(-sweep * sweep * 3.2);

  var color = vec3f(0.012) + film * (0.05 + 0.32 * band * glare) + film * rosette * (0.10 + 0.95 * glare);
  // The text is at the bottom: brightness is capped there so white keeps 4.5:1.
  let quiet = 1.0 - smoothstep(190.0, 245.0, half.y - in.local.y);
  let bright = dot(color, vec3f(0.2126, 0.7152, 0.0722));
  color *= mix(1.0, min(1.0, 0.085 / max(bright, 1e-4)), quiet);
  // A thread of light on the edge.
  let rim = exp(-abs(d + 1.2) / 0.9);
  color += film * rim * (0.22 + 0.5 * glare);
  let grain = fract(sin(dot(in.position.xy, vec2f(12.9898, 78.233))) * 43758.5453) - 0.5;
  return vec4f((color + grain * 0.012) * cover, cover);
}
