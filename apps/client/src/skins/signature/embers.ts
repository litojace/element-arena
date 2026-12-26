import { smoothstep } from "../../animation/fade-curves";
import { mix } from "../fx-timing";
import { limb, type G, type Pt, type Stage } from "./shapes";

/**
 * How the fire of a firework is painted: its stars and its long branches.
 * Tools only (docs/signature-effects.md): each firework flies its own way.
 */
export interface EmberTone {
  ink: number;
  base: number;
  lit: number;
}

/** One star of a shell at `k` of its life, with its tail behind it. */
export interface Star {
  tip: Pt;
  tail: Pt;
  wide: number;
  tone: EmberTone;
}
/** Stars in flight, each a drop of fire with its tail: ink, colour, a lit heart. */
export function streaks(
  g: G,
  s: Stage,
  stars: Star[],
  a: number,
  plain: boolean,
) {
  const shape = ({ tip, tail, wide }: Star, grow: number) => {
    const l = Math.hypot(tip.x - tail.x, tip.y - tail.y) || 1,
      nx = -((tip.y - tail.y) / l),
      ny = (tip.x - tail.x) / l,
      w = wide * grow,
      on = (k: number, side: number) =>
        s.at({
          x: mix(tail.x, tip.x, k) + nx * side * w,
          y: mix(tail.y, tip.y, k) + ny * side * w,
        });
    return [
      on(0, 0),
      on(0.72, -1),
      on(1 + w / l / 2, -0.5),
      on(1 + w / l / 2, 0.5),
      on(0.72, 1),
    ];
  };
  for (const o of stars)
    g.fillStyle(o.tone.ink, 0.8 * a).fillPoints(shape(o, 1.75), true);
  for (const o of stars)
    g.fillStyle(o.tone.base, a).fillPoints(shape(o, 1), true);
  if (plain) return;
  for (const o of stars)
    g.fillStyle(o.tone.lit, a).fillPoints(shape(o, 0.45), true);
}

/** Branches of fire along `paths` (root to tip, in effect units): slim at the
 *  root, fullest near the end, which closes like a drop. */
export function branches(
  g: G,
  s: Stage,
  paths: Pt[][],
  tone: EmberTone,
  a: number,
  plain: boolean,
  /** How thick they are, as a share of a usual firework's. */
  thick = 1,
) {
  const half = (f: number) =>
    thick * mix(0.3, 1, f) * Math.sqrt(1 - smoothstep(0.7, 1, f));
  const row = (w: number, color: number, alpha: number) => {
    g.fillStyle(color, alpha);
    for (const p of paths)
      g.fillPoints(limb(p, (f) => w * half(f), plain ? 7 : 12).map(s.at), true);
  };
  row(2.5, tone.ink, 0.75 * a);
  row(1.35, tone.base, a);
  if (!plain) row(0.6, tone.lit, a);
}
