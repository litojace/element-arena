import type { FireTones } from "../../fire/tones";
import type { G } from "../../fx-kits";
import { fillBetween } from "../../graphics-list/band-shape";
import type { Pt } from "../../ultimate-fx/solids";

/** One stroke of flame along a circle's edge, from its thin tail to its head. */
export interface FlameStroke {
  /** What it goes round, and how far from it its outer edge runs (px). */
  me: Pt;
  reach: number;
  /** Where its tail and its head are (radians). */
  tail: number;
  head: number;
  /** Its widest, just behind the head (px). */
  wide: number;
  alpha: number;
}
const STATIONS = 26,
  /** Where along it the stroke is widest: 0 at the tail, 1 at the head. */
  FULLEST = 0.74,
  /** Tongues torn out of its inner edge, and how deep they are cut. */
  TONGUES = 2.6,
  CUT = 0.55,
  /** How far back the tongues' tips lean, of the stroke's own length. */
  LEANS = 0.16;

/** Its width `s` of the way along, as a share: a point at either end. */
const swell = (s: number) =>
  s < FULLEST
    ? (s / FULLEST) ** 1.35
    : Math.sqrt(Math.max(0, 1 - ((s - FULLEST) / (1 - FULLEST)) ** 2));
/** The tongues: round waves, which `LEANS` curls back as fire does in a swing. */
const torn = (s: number) =>
  1 - CUT * (0.5 + 0.5 * Math.cos(2 * Math.PI * (s * TONGUES + 0.1)));

/**
 * Two tones and one hot edge, no ink line: the deeper tone is its own rim on
 * a pale court. `fine` adds the hot edge, which Low goes without. Nothing of
 * it lies past `reach`.
 */
export function flameStroke(
  g: G,
  { me, reach, tail, head, wide, alpha }: FlameStroke,
  tones: FireTones,
  fine: boolean,
) {
  if (alpha <= 0.01 || Math.abs(head - tail) < 0.05) return;
  /** Its edge that lies `share` of its width in, from `s0` to `s1` along it. */
  const edge = (share: number, s0: number, s1: number, rough: boolean): Pt[] =>
      Array.from({ length: STATIONS + 1 }, (_, i) => {
        const s = s0 + ((s1 - s0) * i) / STATIONS,
          deep = share * swell(s) * (rough ? torn(s) : 1),
          way = tail + (head - tail) * (s - LEANS * deep),
          r = reach - wide * deep;
        return { x: me.x + Math.cos(way) * r, y: me.y + Math.sin(way) * r };
      }),
    layer = (tone: number, from: number, to: number, s0: number, s1: number) =>
      fillBetween(
        g.fillStyle(tone, alpha),
        edge(from, s0, s1, false),
        edge(to, s0, s1, true),
      );
  layer(tones.deep, 0, 1, 0, 1);
  layer(tones.gold, 0.12, 0.62, 0.2, 0.97);
  if (fine) layer(tones.pale, 0.16, 0.34, 0.5, 0.94);
}

/** The true edge of the reach, faint: how far it hits, all of it at once. */
export function reachLine(
  g: G,
  {
    me,
    reach,
    angle,
    spread,
  }: { me: Pt; reach: number; angle: number; spread: number },
  tones: FireTones,
  alpha: number,
) {
  g.lineStyle(2, tones.deep, 0.3 * alpha)
    .beginPath()
    .arc(me.x, me.y, reach - 1, angle - spread, angle + spread)
    .strokePath();
}
