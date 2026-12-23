import { mix } from "../fx-timing";
import {
  layerAt,
  nearness,
  passerSize,
  spot,
  strip,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bead } from "./round";
import type { Corner3, Stand } from "./solid";

/**
 * Little creatures made of balls and bars, that go round the fighter
 * (docs/shop-auras.md, "Solid things"). Nothing in one may swap order while it
 * turns, or it flips: all its ink goes first, then what is one color, and a
 * mark on its skin grows and shrinks as it turns into sight (`mark`).
 */

/** Where something rides at angle `a` of the ring, `r` out and `h` up: its
 *  layer, its place, and its size, from `far` behind the fighter to `near` in
 *  front, less where the floor lies flat and it would hide the feet. */
export function ride(
  s: AuraStage,
  a: number,
  r: number,
  h: number,
  [far, near]: readonly [number, number],
) {
  return {
    g: layerAt(s, a),
    p: spot(s, a, r, h),
    k: mix(far, near, (nearness(a) + 1) / 2) * passerSize(s) ** 1.6,
  };
}

/** A bar from `p` to `q`, `wide` to each side of it at either end, that goes
 *  `past` its end. */
export function bar(
  g: G,
  p: Pt,
  q: Pt,
  [from, to]: readonly [number, number],
  color: number,
  past = 0,
) {
  const long = Math.hypot(q.x - p.x, q.y - p.y) || 1,
    [x, y] = [(q.x - p.x) / long, (q.y - p.y) / long],
    edge = (side: number) => [
      { x: p.x - y * from * side, y: p.y + x * from * side },
      {
        x: q.x - y * to * side + x * past,
        y: q.y + x * to * side + y * past,
      },
    ];
  strip(g, edge(1), edge(-1), color);
}

/** A round part: where its middle is, how large, its color, and that of the
 *  light on top of it. */
export interface Ball {
  at: Corner3;
  r: number;
  tone: number;
  lit?: number;
  /** How tall, if not as tall as wide. */
  high?: number;
  /** Corners in a match. */
  few?: number;
}
/** The ink round some balls: all of it goes before any of their color. */
export function inkBalls(
  g: G,
  on: Stand,
  k: number,
  balls: readonly Ball[],
  ink: number,
  grow = 1.2,
) {
  for (const { at, r, high = r, few = 10 } of balls)
    bead(g, on.at(at), (r + grow) * k, ink, { few, high: (high + grow) * k });
}
export function fillBalls(g: G, on: Stand, k: number, balls: readonly Ball[]) {
  for (const { at, r, high = r, tone, few = 10 } of balls)
    bead(g, on.at(at), r * k, tone, { few, high: high * k });
  for (const { at, r, high = r, lit } of balls) {
    if (lit === undefined) continue;
    const p = on.at(at);
    bead(
      g,
      { x: p.x - r * 0.16 * k, y: p.y - high * 0.34 * k },
      r * 0.62 * k,
      lit,
      {
        few: 8,
        high: high * 0.5 * k,
      },
    );
  }
}

/** How much a side of a creature at angle `a` of the ring is turned to the
 *  camera, 1 to -1: `u` the way it goes, `v` away from the fighter. */
export const toward = (a: number, u: number, v: number) =>
  v * Math.sin(a) + u * Math.cos(a);
/** A spot on a creature's skin, whose side is turned `seen` to the camera
 *  (`toward`): it comes into sight softly. */
export function mark(
  g: G,
  p: Pt,
  r: number,
  color: number,
  seen: number,
  high = r,
) {
  const k = Math.min(1, seen / 0.35);
  if (k > 0.04) bead(g, p, r * k, color, { high: high * k });
}

/**
 * A round head's face, turned a little to the camera from every side, so a
 * creature that passes shows both its eyes: `at` puts a feature on it, in
 * parts of the head's radius from its middle, and `seen` is how much of the
 * face is in sight (`mark`): none of it from behind.
 */
export function faceOf(head: Pt, r: number, a: number) {
  const [way, near] = [-Math.sin(a), Math.cos(a)],
    narrow = 1 - 0.24 * Math.abs(way);
  return {
    at: (x: number, y: number): Pt => ({
      x: head.x + (way * 0.4 + x * narrow) * r,
      y: head.y + (y + 0.08 * near) * r,
    }),
    seen: 0.8 + near,
  };
}
