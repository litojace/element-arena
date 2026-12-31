import { BandShape } from "../graphics-list/band-shape";
import type { G } from "../fx-kits";
import { smoothstep } from "../animation/fade-curves";
import { FIRE } from "../fire/tones";
import type { Pt } from "./solids";

/**
 * The drake that winds up round Sunfire Pillar: a long scaled body, crimson
 * against the bright fire, with a pale belly, flames for a mane and one at the
 * end of its tail. It is seen behind the pillar on one half of each turn and
 * before it on the other, and is slimmer where it turns away.
 */

/** Where its climb goes by, `k` of the way up; `front` is above 0 before the
 * pillar. It may go on past 1. */
export type DrakePath = (k: number) => Pt & {
  front: number;
  /** The pillar covers all of it there: it need not be painted. */
  covered?: boolean;
};
/** A climb round a straight column. */
export interface Winding {
  x: number;
  foot: number;
  top: number;
  /** How far from the column's middle it winds. */
  round: number;
  turns: number;
  /** Which way round it starts (radians; 0 is the right side). */
  start: number;
}
const TAU = Math.PI * 2;
/** Its length, as a share of the whole climb. */
const LONG = 0.62;
const JOINTS = 46;
/** The line round it. */
const LINE = 3;
/** One stripe of its hide goes this far under the next (of half its width). */
const LAPS = 0.05;
/** The most a length may turn (radians) before it is drawn as several. */
const BEND = 0.25;
/** Its own tones: darker than the fire it winds round, so it is seen there.
 * `far` is its flank in the shade, behind the column. */
export const HIDE = {
  ...{ line: 0x33060d, far: 0x5e0d1b, flank: 0x9a1526, back: 0xd23a35 },
  ...{ belly: 0xffe2a0, horn: 0xfff0c8 },
};
/** How much slimmer it is right where it turns away (a share). */
const TURNS_AWAY = 0.36;

interface Joint {
  x: number;
  y: number;
  /** Above 0 in front of the column. */
  front: number;
  covered?: boolean;
  half: number;
  /** Its way along the climb. */
  nx: number;
  ny: number;
}

export const windingUp =
  ({ x, foot, top, round, turns, start }: Winding): DrakePath =>
  (k) => {
    const a = start + k * turns * TAU;
    return {
      x: x + Math.cos(a) * round,
      // Seen a little from above: the near half of each turn hangs lower.
      y: foot - (foot - top) * k + Math.sin(a) * round * 0.34,
      front: Math.sin(a),
    };
  };

function joints(path: DrakePath, head: number): Joint[] {
  const all: Joint[] = [];
  for (let i = 0; i <= JOINTS; i++) {
    const back = i / JOINTS,
      k = head - back * LONG;
    if (k < 0) break;
    const p = path(k),
      q = path(k - 0.004),
      l = Math.hypot(p.x - q.x, p.y - q.y) || 1;
    all.push({
      ...p,
      nx: (p.x - q.x) / l,
      ny: (p.y - q.y) / l,
      // A neck, a body, a tail drawn out thin to its flame.
      half:
        (13 * (0.72 + 0.28 * smoothstep(0, 0.16, back)) * (1 - back) ** 0.72 +
          1.6) *
        (1 - TURNS_AWAY * (1 - smoothstep(0, 0.75, Math.abs(p.front)))),
    });
  }
  return all;
}

/**
 * The way from a to b, in as many joints as its bend asks for, b the last:
 * where it folds back at the column's side its edge and stripes sweep round
 * the turn.
 */
function swept(a: Joint, b: Joint): Joint[] {
  const way = Math.atan2(a.ny, a.nx),
    turn = Math.atan2(a.nx * b.ny - a.ny * b.nx, a.nx * b.nx + a.ny * b.ny),
    n = Math.max(1, Math.ceil(Math.abs(turn) / BEND)),
    mix = (from: number, to: number, k: number) => from + (to - from) * k,
    at = (i: number): Joint => {
      if (i === n) return b;
      const k = i / n;
      return {
        x: mix(a.x, b.x, k),
        y: mix(a.y, b.y, k),
        front: mix(a.front, b.front, k),
        half: mix(a.half, b.half, k),
        nx: Math.cos(way + turn * k),
        ny: Math.sin(way + turn * k),
      };
    };
  return Array.from({ length: n }, (_, i) => at(i + 1));
}

const stripe = new BandShape();

/** One half of it: what is behind the column, or what is before it. */
export function fireDrake(
  g: G,
  path: DrakePath,
  /** How far up its head is: 0 the floor, 1 the sky. */
  head: number,
  half: "behind" | "before",
  size: number,
  alpha: number,
  /** Without its mane and plates, for a weak phone. */
  plain = false,
) {
  if (alpha <= 0 || head <= 0) return;
  const all = joints(path, head),
    mine = (j: Joint) => (half === "before" ? j.front > -0.12 : j.front <= 0),
    // A length that crosses from one half to the other is drawn in both, or
    // its body would be cut through there.
    lies = (a: Joint, b: Joint) =>
      half === "before"
        ? Math.max(a.front, b.front) > 0
        : Math.min(a.front, b.front) <= 0,
    side = (j: Joint, out: number) => ({
      x: j.x - j.ny * out * size,
      y: j.y + j.nx * out * size,
    });
  // Each piece of it that shows in this half, end to end.
  const pieces: Joint[][] = [];
  for (let i = 1, going = false; i < all.length; i++) {
    const a = all[i - 1],
      b = all[i];
    if (!lies(a, b) || (half === "behind" && a.covered && b.covered)) {
      going = false;
      continue;
    }
    if (!going) pieces.push([a]);
    going = true;
    pieces[pieces.length - 1].push(...swept(a, b));
  }
  // It winds one way only, so one side is its back all along: the upper one
  // in front of the column. Behind it only its dark flank shows.
  /** Its hide in stripes from its back (1) down to its belly (-1), side by
   * side: none lies under another, or it would be painted twice. Each is
   * `turned` as wide as it says, its flank all the rest. */
  const hide = (stripes: readonly (readonly [number, number, number])[]) => {
    const strip = (
      color: number,
      from: (j: Joint) => number,
      to: (j: Joint) => number,
    ) => {
      g.fillStyle(color, alpha);
      for (const piece of pieces) {
        stripe.begin();
        for (const j of piece) {
          const p = side(j, j.half * from(j)),
            q = side(j, j.half * to(j));
          stripe.add(p.x, p.y, q.x, q.y);
        }
        stripe.fill(g);
      }
    };
    let upper = (_: Joint) => 1;
    for (const [color, from, to] of stripes) {
      const mid = (from + to) / 2,
        span = (from - to) / 2,
        top = (j: Joint) => mid + span * turned(j),
        foot = (j: Joint) => mid - span * turned(j);
      strip(HIDE.flank, upper, (j) => top(j) - LAPS);
      strip(color, top, foot);
      upper = (j) => foot(j) + LAPS;
    }
    strip(HIDE.flank, upper, () => -1);
  };
  // One flank all the way round. What only one half shows (the shade behind;
  // the mane, the lit back, belly and plates in front) dies away to nothing at
  // each turn, so no line is seen where one half goes on as the other.
  const turned = (j: Joint) =>
    smoothstep(0, 0.6, half === "before" ? j.front : -j.front);
  // Its mane: flames along the back, swept toward the tail.
  for (let i = all.length - 2; i > 1 && half === "before" && !plain; i -= 2) {
    const j = all[i],
      rise = j.half * 1.15 * size * turned(j);
    if (rise < 1 || j.half < 3) continue;
    const root = side(j, j.half * 0.8),
      fore = side(all[i - 1], j.half * 0.8),
      tip = {
        x: root.x - j.nx * rise * 1.1 - j.ny * rise,
        y: root.y - j.ny * rise * 1.1 + j.nx * rise,
      };
    g.fillStyle(HIDE.line, alpha).fillTriangle(
      root.x - j.nx * 3,
      root.y - j.ny * 3,
      fore.x + j.nx * 3,
      fore.y + j.ny * 3,
      tip.x - j.nx * 3,
      tip.y - j.ny * 3 - 2,
    );
    g.fillStyle(FIRE.gold, alpha).fillTriangle(
      root.x,
      root.y,
      fore.x,
      fore.y,
      tip.x,
      tip.y,
    );
  }
  // Still coming out of the lava, it is round where it leaves it.
  const last = all[all.length - 1];
  if (head < LONG && lies(all[Math.max(0, all.length - 2)], last))
    for (const [color, grow] of [
      [HIDE.line, 3],
      [half === "before" ? HIDE.flank : HIDE.far, 0],
    ])
      g.fillStyle(color, alpha).fillCircle(
        last.x,
        last.y,
        (last.half + grow) * size,
      );
  // Its line thins with the tail, or it would end blunt, and lies along its
  // two edges only: under all of it, it would cost as much as the body.
  g.fillStyle(HIDE.line, alpha);
  for (const piece of pieces)
    for (const way of [1, -1]) {
      stripe.begin();
      piece.forEach((j, i) => {
        const inner = (at: Joint) => side(at, way * Math.max(0, at.half - 1)),
          p = side(j, way * (j.half + LINE * Math.min(1, j.half / LINE))),
          q = inner(j);
        // Inside a bend tighter than it is wide, its edge doubles back within
        // the body: no line there.
        if (i) {
          const before = piece[i - 1],
            was = inner(before);
          if (
            (q.x - was.x) * (j.x - before.x) +
              (q.y - was.y) * (j.y - before.y) <
            0
          )
            return;
        }
        stripe.add(p.x, p.y, q.x, q.y);
      });
      stripe.fill(g);
    }
  if (half === "behind") hide([[HIDE.far, 1, -1]]);
  if (half === "before") {
    hide([
      [HIDE.back, 0.86, 0.2],
      [HIDE.belly, -0.42, -0.94],
    ]);
    // Plates across its belly and back.
    for (let i = 2; i < all.length && !plain; i += 2) {
      const j = all[i],
        shown = turned(j);
      if (shown <= 0 || j.half < 3) continue;
      g.lineStyle(1.4 * size, HIDE.line, 0.5 * alpha * shown);
      const a = side(j, j.half),
        b = side(j, -j.half);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }
  if (head >= LONG && lies(last, last)) tailFlame(g, last, size, alpha);
  // Far behind the column its horns would stick out past it, on no head.
  if (all.length > 2 && mine(all[0]))
    drakeHead(g, all[0], size, alpha, all[0].front > -0.6);
}

/** A shape in its own measure: along its way, and up from it. */
type Shape = readonly (readonly [number, number])[];
/** Its tail ends in a small flame, from its line to its heart. */
const TAIL_FLAME: Shape = [
  [6, -2],
  [-3, -6],
  [-13, -5],
  [-9, -1],
  [-26, 4],
  [-12, 6],
  [-14, 12],
  [0, 7],
  [6, 2],
];
function tailFlame(g: G, j: Joint, size: number, alpha: number) {
  for (const [color, share, grow] of [
    [HIDE.line, 1, 4],
    [FIRE.body, 1, 0],
    [FIRE.pale, 0.5, 0],
  ] as const) {
    const out = TAIL_FLAME.map(([u, v]) => ({
      x: j.x + (j.nx * u - j.ny * v) * share * size,
      y: j.y + (j.ny * u + j.nx * v) * share * size,
    }));
    if (grow) g.lineStyle(grow, color, alpha).strokePoints(out, true, true);
    g.fillStyle(color, alpha).fillPoints(out, true);
  }
}

/** Its head, seen from the side: nose along its way, its brow up. */
const HEAD = {
  mane: [
    [-2, 12],
    [-14, 19],
    [-12, 11],
    [-27, 12],
    [-18, 5],
    [-31, 0],
    [-17, -3],
    [-24, -11],
    [-6, -9],
  ],
  maneHeart: [
    [-4, 9],
    [-13, 14],
    [-11, 8],
    [-21, 9],
    [-14, 3],
    [-23, 0],
    [-13, -3],
    [-6, -6],
  ],
  farHorn: [
    [4, 12],
    [0, 21],
    [-9, 28],
    [-20, 30],
    [-11, 23],
    [-6, 12],
  ],
  horn: [
    [0, 11],
    [-8, 19],
    [-20, 23],
    [-34, 21],
    [-22, 16],
    [-12, 7],
  ],
  jaw: [
    [-8, -5],
    [6, -4],
    [15, -9],
    [24, -10],
    [23, -14],
    [14, -17],
    [2, -14],
    [-7, -10],
  ],
  mouth: [
    [2, -4],
    [21, -2],
    [17, -9],
    [10, -10],
  ],
  skull: [
    [-9, -8],
    [-13, 0],
    [-10, 9],
    [-2, 14],
    [7, 14],
    [13, 8],
    [20, 8],
    [26, 10],
    [31, 6],
    [31, 0],
    [26, -3],
    [13, -2],
    [4, -5],
  ],
  lit: [
    [-9, 6],
    [-2, 11],
    [6, 11],
    [12, 6],
    [20, 5],
    [26, 7],
    [22, 3],
    [11, 3],
    [2, 7],
  ],
  brow: [
    [1, 10],
    [12, 6],
    [13, 9],
    [6, 14],
    [0, 14],
  ],
} satisfies Record<string, Shape>;

function drakeHead(
  g: G,
  j: Joint,
  size: number,
  alpha: number,
  horned: boolean,
) {
  // `up` is always the sky's side.
  const long = size * 1.3,
    up = (j.nx >= 0 ? 1 : -1) * long,
    at = (u: number, v: number) => ({
      x: j.x + j.nx * u * long + j.ny * v * up,
      y: j.y + j.ny * u * long - j.nx * v * up,
    }),
    shape = (pts: Shape, color: number) =>
      g.fillStyle(color, alpha).fillPoints(
        pts.map(([u, v]) => at(u, v)),
        true,
      ),
    lined = (pts: Shape, color: number) => {
      g.lineStyle(5, HIDE.line, alpha).strokePoints(
        pts.map(([u, v]) => at(u, v)),
        true,
        true,
      );
      shape(pts, color);
    },
    round = (u: number, v: number, wide: number, color: number) => {
      const { x, y } = at(u, v);
      g.fillStyle(color, alpha).fillEllipse(x, y, wide * size, wide * size, 12);
    };
  if (horned) {
    lined(HEAD.farHorn, FIRE.gold);
    lined(HEAD.mane, FIRE.body);
    shape(HEAD.maneHeart, FIRE.gold);
  }
  lined(HEAD.jaw, HIDE.flank);
  shape(HEAD.mouth, FIRE.pale);
  lined(HEAD.skull, HIDE.flank);
  shape(HEAD.lit, HIDE.back);
  if (horned) lined(HEAD.horn, HIDE.horn);
  round(6, 5, 11, HIDE.line);
  round(6.4, 5, 8.4, FIRE.pale);
  round(7.6, 4.8, 4.4, HIDE.line);
  // Its brow leans on its eye: fierce, and never a tooth.
  shape(HEAD.brow, HIDE.line);
  round(26, 5, 2.6, HIDE.line);
}
