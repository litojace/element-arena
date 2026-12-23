import { hash, type G } from "../fx-kits";
import { onRing, type Pt } from "../ultimate-fx/solids";
import type { StoneTones } from "./stone";

/** Part of a ring on the floor: `half` radians either side of `angle`. */
export interface Arc extends Pt {
  angle: number;
  half: number;
}
const POINTS = 40;
/** How far its edge bulges in and out, never in step from side to side. */
const bulge = (i: number, side: number) =>
  Math.sin(i * 1.7 + side * 2) * 1.8 + 5.5 * (hash(i * 3 + side * 7) - 0.5);

/**
 * One low roll of earth along part of a ring, `at` out from its middle: a lit
 * crest, its far side in the shade, thin at both ends, in one outline.
 */
export function earthRoll(
  g: G,
  arc: Arc,
  at: number,
  /** Half its width. */
  thick: number,
  high: number,
  tones: StoneTones,
  alpha: number,
) {
  if (alpha <= 0) return;
  /** The strip from `from` to `to` across it (-1 its near edge, 1 its far). */
  const strip = (from: number, to: number, lift: number, grow = 0) => {
      const edge = (side: number) =>
        Array.from({ length: POINTS + 1 }, (_, i) => {
          const t = (i / POINTS) * 2 - 1,
            wide = Math.max(0.12, Math.sqrt(1 - t ** 4)),
            r = at + side * thick * wide + bulge(i, side) * wide,
            p = onRing(
              arc.x,
              arc.y,
              r + Math.sign(side) * grow,
              arc.angle + t * arc.half,
            );
          return { x: p.x, y: p.y - lift * wide };
        });
      return [...edge(from), ...edge(to).reverse()];
    },
    fill = (tone: number, share: number, points: Pt[]) =>
      g.fillStyle(tone, share * alpha).fillPoints(points, true);
  // From the floor up: its outline, its side in the shade, its top.
  const lifts = [0, 0.5, 1].map((k) => k * high);
  for (const lift of lifts) fill(tones.ink, 1, strip(-1, 1, lift, 2.4));
  for (const lift of lifts) fill(tones.shade, 1, strip(-1, 1, lift));
  fill(tones.stone, 1, strip(-0.95, 0.5, high));
  fill(tones.pale, 0.8, strip(-0.62, -0.12, high));
}
