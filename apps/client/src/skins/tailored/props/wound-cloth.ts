import { line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/**
 * A length of cloth wound round and round a head: the khăn vấn family. Seen
 * from the front, each turn climbs from both sides and crosses over the brow
 * in the shape of the letter nhân (人).
 */
export interface WoundTones {
  lit: string;
  base: string;
  deep: string;
  ink: string;
}
export interface WoundBand {
  /** Its two edges, point for point, from one end to the other. */
  outer: readonly Pt[];
  inner: readonly Pt[];
  turns: number;
  tones: WoundTones;
  /** Which point of the edges is over the brow; none in profile or behind. */
  crossed?: number;
}
/** The crossing over the brow: how high it stands, and how wide it is. */
const PEAK = 2.6,
  STRAND = 8;

const between = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

export function woundCloth(
  k: Kit,
  name: string,
  { outer, inner, turns, tones, crossed }: WoundBand,
) {
  const across = (t: number) => outer.map((p, i) => between(p, inner[i], t));
  /** The edge of a turn, `t` from the outer edge (0) to the inner one (1). */
  const run = (t: number) => {
    const points = across(t);
    if (crossed === undefined) return smooth(points, false);
    const [x, y] = points[crossed];
    // The strand from the left runs on over the one from the right.
    return (
      smooth([...points.slice(0, crossed), [x - STRAND, y + 0.7]], false) +
      `L${x + 2.4} ${(y - PEAK).toFixed(1)}M${x} ${(y - PEAK * 0.55).toFixed(1)}L${x + STRAND} ${(y + 0.7).toFixed(1)}` +
      smooth(
        [[x + STRAND, y + 0.7], ...points.slice(crossed + 1)],
        false,
      ).replace(/^M\S+ \S+?(?=C)/, "")
    );
  };
  const shape = `${smooth(outer, false)}${smooth([...inner].reverse(), false).replace("M", "L")}Z`;
  const ys = [...outer, ...inner].map(([, y]) => y),
    middle = outer[Math.floor(outer.length / 2)];
  const seams = Array.from({ length: turns - 1 }, (_, i) => (i + 1) / turns);
  const shine = Array.from({ length: turns }, (_, i) => (i + 0.32) / turns);
  return k.form(
    shape,
    k.radial(
      name,
      [middle[0] - 14, Math.min(...ys), 62],
      [
        [0, tones.lit],
        [0.42, tones.base],
        [1, tones.deep],
      ],
    ),
    shine.map((t) => line(run(t), tones.lit, 1.5, 0.6)).join("") +
      seams.map((t) => line(run(t), tones.ink, 1.3, 0.85)).join("") +
      // The turn's own thickness casts a line of shade on the next.
      seams
        .map((t) => line(run(t + 0.24 / turns), tones.deep, 1.6, 0.55))
        .join("") +
      line(run(0.98), tones.deep, 2.4, 0.6),
  );
}
