// What Prismell's attacks share: panes of glass laid over a stretch of floor
// to its exact edge, stars of light, and splinters.
import type Phaser from "phaser";
import { prismellPoints } from "../../prismell-attack-fx";
import { blend, clamp, easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { flight, REST, type Throw, thrownRound } from "../kit/thrown";
import { GLASS } from "./palette";

type G = Phaser.GameObjects.Graphics;
interface At {
  x: number;
  y: number;
}
/** Its foot under its middle (px). */
export const FOOT = 21;

/** Where its heart, its shell and the top of it are drawn just now. */
export function shellOf(stage: Stage) {
  const { x, y } = stage.boss,
    p = prismellPoints(stage.fx.scene);
  return {
    heart: p?.heart ?? { x: x + 10, y: y - 45 },
    shell: p?.shell ?? { x: x + 10, y: y - 45 },
    top: p?.shellTop ?? { x: x + 10, y: y - 110 },
    /** Its face: no light is drawn across it. */
    face: p?.head && { ...p.head, r: p.headR ?? 0 },
  };
}
/** A slice of a ring: a cone, a band and a whole circle are all one. */
export interface Slice {
  inner: number;
  outer: number;
  from: number;
  to: number;
}
export const whole = (outer: number, inner = 0): Slice => ({
  inner,
  outer,
  from: 0,
  to: TAU,
});
/**
 * Glass over a slice of the floor: three-sided panes, no gap between them,
 * the outermost ones ending on the slice's own edge.
 */
export function drawPanes(
  { fx, low }: Stage,
  at: At,
  s: Slice,
  look: {
    color: (across: number, chance: number) => number;
    /** How much of a pane shows, `far` of the way out (0 to 1). */
    alpha: (far: number, chance: number) => number;
    /** About how large a pane is (px). */
    size: number;
    seed: number;
  },
) {
  const size = look.size * (low ? 1.5 : 1),
    rings = Math.max(1, Math.round((s.outer - s.inner) / size)),
    // Never so few that its edge falls short of the circle it stands for.
    sides = Math.max(
      Math.ceil((s.to - s.from) / 0.26),
      Math.round(((s.to - s.from) * (s.inner + s.outer)) / 2 / size),
    ),
    closed = s.to - s.from > TAU - 0.01;
  const corner = (ring: number, side: number) => {
    const n = closed ? side % sides : side,
      key = look.seed + ring * 41 + n * 7,
      inside = ring > 0 && ring < rings,
      edge = !closed && (side === 0 || side === sides),
      r =
        s.inner +
        ((s.outer - s.inner) *
          (ring + (inside ? (hash(key) - 0.5) * 0.62 : 0))) /
          rings,
      a =
        s.from +
        ((s.to - s.from) *
          (n + (inside && !edge ? (hash(key + 1) - 0.5) * 0.7 : 0))) /
          sides;
    return { x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r };
  };
  const pane = (
    a: At,
    b: At,
    c: At,
    far: number,
    across: number,
    key: number,
  ) => {
    const chance = hash(key),
      alpha = look.alpha(far, chance);
    if (alpha > 0.015)
      fx.floorSolid
        .fillStyle(look.color(across, chance), alpha)
        .fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
    // Light runs along where they meet.
    if (!low && alpha > 0.1)
      fx.floorSolid
        .lineStyle(2, GLASS.white, alpha * 0.7)
        .strokeTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
  };
  for (let ring = 0; ring < rings; ring++)
    for (let side = 0; side < sides; side++) {
      const a = corner(ring, side),
        b = corner(ring, side + 1),
        c = corner(ring + 1, side),
        d = corner(ring + 1, side + 1),
        key = look.seed + ring * 97 + side * 13,
        far = (ring + 0.5) / rings,
        across = (side + 0.5) / sides;
      if (ring || s.inner) pane(a, b, d, far, across, key);
      pane(a, c, d, far, across, key + 5);
    }
}
/** A color with this much of the light on it (0 to 1). */
export const lit = (color: number, light: number) =>
  blend(color, GLASS.white, clamp(light));
/** A star of light: long arms, short ones between them. */
export function star(
  g: G,
  x: number,
  y: number,
  r: number,
  look: { color: number; alpha: number; arms?: number; turn?: number },
) {
  if (look.alpha <= 0.01 || r < 1) return;
  const arms = look.arms ?? 4,
    n = arms * 4;
  g.fillStyle(look.color, look.alpha).fillPoints(
    Array.from({ length: n }, (_, i) => {
      const a = (look.turn ?? 0) + (i / n) * TAU,
        far = i % 2 ? r * 0.13 : i % 4 ? r * 0.42 : r;
      return { x: x + Math.cos(a) * far, y: y + Math.sin(a) * far };
    }),
    true,
  );
}
/** The same star with a colored edge to it, as light on a pale floor needs. */
export function flare(
  g: G,
  x: number,
  y: number,
  r: number,
  color: number,
  alpha: number,
  turn = 0,
) {
  star(g, x, y, r, { color, alpha: alpha * 0.8, turn });
  star(g, x, y, r * 0.72, { color: GLASS.white, alpha, turn });
}
/** Splinters in the air and on the floor, each in one of `colors`. */
export function drawSplinters(
  stage: Stage,
  thrown: readonly Throw[],
  age: number,
  o: {
    colors: readonly number[];
    /** How far up they start (px). */
    up?: number;
    size?: number;
    left: number;
  },
) {
  if (age < 0 || o.left <= 0.01) return;
  for (const [i, t] of thrown.entries()) {
    const at = flight(t, stage.calm ? REST : age);
    if (stage.sees(at.x, at.y - at.up, 40))
      stage.put(
        `shard-${i % 4}`,
        at.x,
        at.y,
        at.up + (o.up ?? 0) * Math.max(0, 1 - age * 2.4) ** 2 + 6,
        {
          scale: (o.size ?? 0.7) * (0.6 + 0.6 * hash(t.seed + 8)),
          turn: hash(t.seed) * TAU + at.turn,
          tint: lit(o.colors[i % o.colors.length], 0.25 * hash(t.seed + 9)),
          alpha: o.left,
          clear: true,
        },
      );
  }
}
/** Glass that breaks at a place and flies all ways. */
export const breaks = (
  stage: Stage,
  x: number,
  y: number,
  radius: number,
  count: number,
  seed: number,
) =>
  thrownRound(
    x,
    y,
    radius,
    stage.low ? Math.ceil(count * 0.55) : count,
    [70, 230],
    [140, 330],
    seed,
  );
/** Crystals standing at a place: up at once, then crumbled into the floor. */
export function drawTeeth(
  stage: Stage,
  x: number,
  y: number,
  age: number,
  o: { scale: number; tint: number; left: number; seed: number },
) {
  const grown = easeOut(age / 0.1);
  if (grown < 0.03 || o.left < 0.02 || !stage.sees(x, y, 70, 100)) return;
  stage.put(`teeth-${Math.floor(hash(o.seed) * 3)}`, x, y, 0, {
    scale: o.scale,
    tall: grown * (0.35 + 0.65 * o.left),
    flip: hash(o.seed + 1) > 0.5,
    tint: o.tint,
    alpha: smooth(o.left * 1.6),
  });
}
