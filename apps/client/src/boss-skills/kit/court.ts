// Breaks in the court's floor, drawn as solid shapes: cracks that taper,
// with whatever glows under the floor showing through.
import type Phaser from "phaser";
import { blend, clamp, hash, TAU } from "./motion";
import { fillConvex, fillRun, type Point } from "./plain";

type G = Phaser.GameObjects.Graphics;
/** A crack: where it runs, how wide it is at its root, and when it opens. */
export interface Crack {
  points: Point[];
  width: number;
  /** The share of the break at which it starts (branches start late). */
  from: number;
}

/** A piece of the floor between cracks, tipped a little, so lit its own way. */
export interface Plate {
  corners: Point[];
  /** Lighter (over 0) or darker than the floor it was. */
  tone: number;
  from: number;
}
export interface Fracture {
  cracks: Crack[];
  plates: Plate[];
}
/** How far out the floor breaks across, as shares of the radius. */
const ACROSS = [0.08, 0.27, 0.48, 0.71, 0.96];

/**
 * How stone breaks under a blow at (x, y): straight-sided cracks out to
 * `radius`, breaks across from one to the next, and plates between them.
 */
export function fracture(
  x: number,
  y: number,
  radius: number,
  arms: number,
  width: number,
  seed: number,
): Fracture {
  const corners = Array.from({ length: arms }, (_, i) =>
    ACROSS.map((far, k) => {
      const s = seed + i * 31 + k * 7,
        a = ((i + (hash(s) - 0.5) * (k ? 0.62 : 0.3)) / arms) * TAU,
        r = radius * Math.min(0.97, far * (0.93 + 0.14 * hash(s + 1)));
      return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
    }),
  );
  const cracks: Crack[] = [],
    plates: Plate[] = [];
  for (const [i, arm] of corners.entries()) {
    const next = corners[(i + 1) % arms],
      s = seed + i * 53;
    cracks.push({
      points: arm,
      width: width * (0.7 + 0.6 * hash(s)),
      from: 0,
    });
    for (let k = 1; k < ACROSS.length; k++) {
      // The last one is the edge of the break: the rim draws it.
      if (k < ACROSS.length - 1 && hash(s + k) > 0.22) {
        const a = arm[k],
          b = next[k],
          bend = (hash(s + k * 3) - 0.5) * 0.16;
        cracks.push({
          points: [
            a,
            {
              x: (a.x + b.x) / 2 - (b.y - a.y) * bend,
              y: (a.y + b.y) / 2 + (b.x - a.x) * bend,
            },
            b,
          ],
          width: width * (0.34 + 0.25 * hash(s + k * 5)),
          from: ACROSS[k] * 0.9,
        });
      }
      plates.push({
        corners: [arm[k - 1], arm[k], next[k], next[k - 1]],
        tone: hash(s + k * 11) * 2 - 1,
        from: ACROSS[k - 1],
      });
    }
  }
  return { cracks, plates };
}
/** A plate that shows less than this lies as the floor did: not drawn. */
const FAINT = 0.05;
/** The plates, each tipped into or out of the light. */
export function drawPlates(
  solid: G,
  plates: readonly Plate[],
  reach: number,
  alpha: number,
) {
  for (const plate of plates) {
    const shows = Math.abs(plate.tone) * (plate.tone > 0 ? 0.26 : 0.34) * alpha;
    if (reach < plate.from || shows < FAINT) continue;
    solid.fillStyle(plate.tone > 0 ? 0xffe2ae : 0x2e1a10, shows);
    fillConvex(solid, plate.corners);
  }
}

/** The two edges of a tapering shape along the first `reach` (0 to 1) of a run. */
function tapered(points: Point[], width: number, reach: number) {
  const end = clamp(reach) * (points.length - 1),
    n = Math.ceil(end),
    left: Point[] = [],
    right: Point[] = [];
  if (n < 1) return { left, right };
  for (let i = 0; i <= n; i++) {
    const b = points[i],
      a = points[Math.max(0, i - 1)],
      c = points[Math.min(points.length - 1, i + 1)],
      l = Math.hypot(c.x - a.x, c.y - a.y) || 1,
      nx = -(c.y - a.y) / l,
      ny = (c.x - a.x) / l,
      part = i === n ? end - (n - 1) : 1,
      x = i ? a.x + (b.x - a.x) * part : b.x,
      y = i ? a.y + (b.y - a.y) * part : b.y,
      w = (width / 2) * (1 - Math.min(i, end) / end) ** 0.7;
    left.push({ x: x + nx * w, y: y + ny * w });
    right.push({ x: x - nx * w, y: y - ny * w });
  }
  return { left, right };
}
export interface CrackLook {
  /** Its depth, its lit lower lip, and the light under the floor. */
  dark: number;
  lip: number;
  heart: number;
  /** How hot it is under the floor, 0 (none) to 1. */
  heat: number;
  alpha: number;
  /** What shines up through them instead of that heat (0 to 1 strong). */
  light?: { color: number; strength: number };
}
/** The cracks, opened as far as `reach` (0 to 1). */
export function drawCracks(
  solid: G,
  cracks: readonly Crack[],
  reach: number,
  look: CrackLook,
) {
  if (look.alpha <= 0.01) return;
  const each = (
    width: number,
    color: number,
    alpha: number,
    down: number,
    short = 1,
    only: readonly Crack[] = cracks,
  ) => {
    solid.fillStyle(color, alpha);
    for (const crack of only) {
      const open = (reach - crack.from) / (1 - crack.from),
        { left, right } = tapered(
          crack.points,
          crack.width * width,
          open * short,
        );
      if (down) for (const p of [...left, ...right]) p.y += down;
      fillRun(solid, left, right);
    }
  };
  const { light, heat } = look,
    // Never less than that heat, so it takes over from it without a blink.
    shines = light ? Math.max(light.strength, 0.6 * heat) * look.alpha : 0;
  // Its lower lip catches the light from the upper left; on a small one across
  // it would be thinner than a screen's own point.
  const roots = cracks.filter((c) => c.from === 0);
  each(1.15, look.lip, 0.75 * look.alpha, 2, 1, roots);
  each(1, look.dark, 0.95 * look.alpha, 0);
  if (light && shines > 0.01) {
    // It dies from the edges in, so the crack is dark and deep again at once.
    const seen = Math.min(1, 2.5 * shines),
      wide = Math.sqrt(shines);
    each(wide, light.color, seen, 0);
    each(0.45 * wide, blend(light.color, 0xffffff, 0.55), seen, 0, 0.9, roots);
  } else if (heat > 0.02) each(0.52, look.heart, heat * look.alpha, 0.5, 0.86);
}
