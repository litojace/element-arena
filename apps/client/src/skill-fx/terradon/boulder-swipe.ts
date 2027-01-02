import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { ease, hash, type Follow, type Shot } from "../../fx-kits";
import { dust, rocks } from "../../fx-bits/earth";
import { fillBetween } from "../../graphics-list/band-shape";
import { roughStone, stoneOf, type StoneTones } from "../../fx-bits/stone";
import type { MoveFx } from "../move";
import { stoneHit } from "../stone-hit";
import { clamp01, pop } from "../../skins/fx-timing";
import { SQ, footShade, type Pt } from "../../ultimate-fx/solids";

/**
 * Boulder Swipe: "A wide swing in front of you." A boulder is dragged round
 * the half circle at the end of the reach, ploughing the floor, and breaks
 * where the swing ends.
 */
/** The boulder goes round in this long; then its pieces lie and fade (ms). */
const SWING = 120;
const TOTAL = 520;
/** Its middle, over the point it is swung round; its foot is a radius below. */
const RISE = 8;
const BOULDER = 21;
/** A step of the furrow (radians): short enough to look round. */
const STEP = 0.13;

/** What it breaks into: how far each piece goes, how big, how high. */
const PIECES = [
  { side: -0.45, out: 38, r: 14, up: 10 },
  { side: 0.5, out: 52, r: 11.5, up: 19 },
  { side: 1.5, out: 30, r: 8.5, up: 15 },
  { side: -1.5, out: 32, r: 7, up: 23 },
  { side: 0, out: 78, r: 5.5, up: 27 },
];

/** Half the swing, either side of the aim: the server's arc, no more. */
export const swingHalf = (a: Ability) =>
  Math.min(Math.PI * 0.95, Math.acos(a.arc ?? 0.3));

/** The ploughed floor behind the boulder: a dark cut, its thrown-up edge. */
export function furrow(
  fx: Fx,
  path: Pt[],
  from: Pt,
  tones: StoneTones,
  k: number,
) {
  if (path.length < 2 || k <= 0) return;
  const last = path.length - 1,
    /** At each point, how far each edge is from it for a width of 1. */
    outward = (side: number) =>
      path.map((p, i) => {
        // Thin where it starts, as wide as the boulder where it is, torn at
        // its edges and round where it stops.
        const half =
            Math.min(1, i / (last * 0.55), 0.35 + (last - i) * 0.45) *
            (0.82 + 0.36 * hash(i * 3 + side)),
          dx = p.x - from.x,
          dy = (p.y - from.y) / SQ,
          d = Math.hypot(dx, dy) || 1;
        return {
          x: (dx / d) * half * side,
          y: (dy / d) * half * side * SQ,
        };
      }),
    outer = outward(1),
    inner = outward(-1),
    edge = (width: number, side: Pt[]) =>
      path.map((p, i) => ({
        x: p.x + side[i].x * width,
        y: p.y + side[i].y * width,
      })),
    band = (width: number, color: number, alpha: number) =>
      fillBetween(
        fx.floorSolid.fillStyle(color, alpha),
        edge(width, outer),
        edge(width, inner),
      );
  band(12, tones.pale, 0.55 * k);
  band(8.5, tones.ink, 0.75 * k);
  fx.floorSolid
    .lineStyle(1.6, tones.shade, 0.9 * k)
    .strokePoints(edge(3, inner), false);
  // Clods turned up along it, here and there.
  const banks = [edge(15, outer), edge(14, inner)];
  for (let i = 3; i < last; i++) {
    if (hash(i * 11) < 0.5) continue;
    const p = banks[i % 2][i],
      r = 1.8 + hash(i) * 3.4;
    roughStone(
      fx.floorSolid,
      p.x + (hash(i * 5) - 0.5) * 8,
      p.y + (hash(i * 7) - 0.5) * 8,
      r,
      i,
      tones,
      { sides: 5, seed: i, alpha: k },
    );
  }
}

/** The boulder's pieces after it breaks at `at`, `t` seconds on. */
function pieces(
  fx: Fx,
  at: Pt,
  heading: number,
  t: number,
  tones: StoneTones,
  alpha: number,
) {
  PIECES.forEach((p, i) => {
    // Up and over once, then it lies where it fell.
    const fall = clamp01(t / 0.2),
      a = heading + p.side,
      x = at.x + Math.cos(a) * p.out * ease(fall),
      y = at.y + Math.sin(a) * p.out * ease(fall) * SQ,
      z = Math.sin(fall * Math.PI) * p.up;
    footShade(fx, x, y, p.r * 1.7, 0.7 * alpha);
    roughStone(
      fx.stand(y, { x, up: z }),
      x,
      y - z - p.r * 0.7,
      p.r,
      i * 2 + ease(fall) * 5,
      tones,
      { sides: 6, seed: 20 + i, alpha },
    );
  });
}

function swing(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = stoneOf(color),
    half = swingHalf(a),
    reach = a.range * 0.9 - BOULDER,
    // Copied: the game moves the point it hands out.
    here = (): Pt => ({ ...(at?.() ?? { x: x0, y: y0 }) }),
    first = here(),
    onSwing = (from: Pt, swept: number): Pt => ({
      x: from.x + Math.cos(angle - half + swept) * reach,
      y: from.y - RISE + BOULDER + Math.sin(angle - half + swept) * reach * SQ,
    }),
    path = [onSwing(first, 0)];
  let from = first,
    swept = 0,
    broke = false;
  /** Drag it on to `to`, the furrow left where it passed as the caster walks. */
  const drag = (to: number) => {
    const next = here(),
      n = Math.ceil((to - swept) / STEP);
    for (let i = 1; i <= n; i++) {
      const k = i / n;
      path.push(
        onSwing(
          {
            x: from.x + (next.x - from.x) * k,
            y: from.y + (next.y - from.y) * k,
          },
          swept + (to - swept) * k,
        ),
      );
    }
    from = next;
    swept = to;
  };
  const ahead = onSwing(first, half);
  rocks(fx, ahead.x, ahead.y, 6, [120, 280], [90, 240], {
    angle,
    spread: 1,
    size: [2.5, 4.5],
  });
  shot(TOTAL, (k) => {
    const ms = k * TOTAL,
      t = clamp01(ms / SWING),
      // Slowing only a little: a heavy thing keeps going.
      turned = fx.reduced ? 1 : t * (1.7 - 0.7 * t),
      fade = 1 - smoothstep(0.55, 1, k);
    if (swept < 2 * half) drag(2 * half * turned);
    furrow(fx, path, { x: from.x, y: from.y + BOULDER - RISE }, tones, fade);
    const now = path[path.length - 1];
    if (!fx.reduced && ms >= SWING) {
      const heading = angle + half + Math.PI / 2;
      if (!broke) {
        broke = true;
        dust(fx, now.x, now.y, 4, [30, 120], {
          angle: heading,
          spread: 1.1,
          size: [9, 15],
        });
      }
      pieces(fx, now, heading, (ms - SWING) / 1000, tones, fade);
      return;
    }
    // Rolled over the floor: it turns as far as it goes.
    const r = BOULDER * (fx.reduced ? 1 : 0.6 + 0.4 * pop(clamp01(ms / 50)));
    footShade(fx, now.x, now.y, r * 2, 0.9 * fade);
    roughStone(
      fx.stand(now.y),
      now.x,
      now.y - r * 0.92,
      r,
      (swept * reach) / BOULDER,
      tones,
      { alpha: fade },
    );
  });
}

export const boulderSwipe: MoveFx = { cast: swing, hit: stoneHit };
