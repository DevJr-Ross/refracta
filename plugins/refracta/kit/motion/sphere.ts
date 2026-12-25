export interface Vec { x: number; y: number; z: number }

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Evenly spread points on a sphere, or only on its front or back cap. */
export function spread(count: number, part: "all" | "front" | "back" = "all"): Vec[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    if (part === "all") {
      const y = 1 - 2 * t;
      const r = Math.sqrt(1 - y * y);
      return { x: Math.cos(i * GOLDEN) * r, y, z: Math.sin(i * GOLDEN) * r };
    }
    // Cap: from the centre outwards, never reaching the equator.
    const reach = (0.12 + 0.72 * Math.sqrt(t)) * (count > 12 ? 1.45 : 1.05);
    const r = count === 1 ? 0 : Math.sin(reach);
    const depth = Math.cos(reach);
    return { x: Math.cos(i * GOLDEN) * r, y: Math.sin(i * GOLDEN) * r, z: part === "front" ? depth : -depth };
  });
}

export function rotate({ x, y, z }: Vec, yaw: number, pitch: number): Vec {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  return { x: x1, y: y * cp - z1 * sp, z: y * sp + z1 * cp };
}

/** Position, scale and opacity on screen, with the radius as the unit.
 * Whatever is seen can be read: opacity starts at 0.56 (4.5:1 on white) and what is behind disappears. */
export function project(p: Vec) {
  const near = (p.z + 1) / 2;
  const scale = 0.5 + near * 0.75;
  return { x: p.x * (0.82 + near * 0.18), y: p.y * (0.82 + near * 0.18), scale, opacity: near < 0.42 ? 0 : 0.56 + 0.44 * ((near - 0.42) / 0.58) ** 1.4, depth: Math.round(near * 100) };
}

/** Place of each word: the chosen ones in front, the others behind. */
export function arrange(groups: readonly string[], chosen: string | null): Vec[] {
  if (!chosen) return spread(groups.length);
  const front = spread(groups.filter((a) => a === chosen).length, "front");
  const back = spread(groups.length - front.length, "back");
  let f = 0;
  let b = 0;
  return groups.map((a) => (a === chosen ? front[f++]! : back[b++]!));
}
