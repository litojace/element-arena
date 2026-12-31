import { BandShape } from "../graphics-list/band-shape";
import type { G } from "../fx-kits";
import { smoothstep } from "../animation/fade-curves";
import { FIRE } from "../fire/tones";
import type { Pt } from "./solids";

/**
 * The drake of fire that winds up round Sunfire Pillar: a long scaled body
 * with a lit back, a gold belly and flames for a mane, seen behind the pillar
 * on one half of each turn and before it on the other.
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
/** The most a length may turn (radians) before it is drawn as several. */
const BEND = 0.25;
/** Its flank in the shade, behind the column. */
const SHADED = 0xa82a14;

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
      // A neck, a body, a tail drawn out to a point.
      half:
        13 * (0.72 + 0.28 * smoothstep(0, 0.16, back)) * (1 - back) ** 0.72 +
        1 -
        back,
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
  const strip = (
    color: number,
    from: number,
    to: number,
    /** How much of its width it has at a joint. */
    wide: (j: Joint) => number = () => 1,
  ) => {
    g.fillStyle(color, alpha);
    for (const piece of pieces) {
      stripe.begin();
      for (const j of piece) {
        const mid = (from + to) / 2,
          span = ((from - to) / 2) * wide(j),
          p = side(j, j.half * (mid + span)),
          q = side(j, j.half * (mid - span));
        stripe.add(p.x, p.y, q.x, q.y);
      }
      stripe.fill(g);
    }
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
    g.fillStyle(FIRE.ink, alpha).fillTriangle(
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
      [FIRE.ink, 3],
      [FIRE.deep, 0],
    ])
      g.fillStyle(color, alpha).fillCircle(
        last.x,
        last.y,
        (last.half + grow) * size,
      );
  // Its line thins with the tail, or it would end blunt, and lies along its
  // two edges only: under all of it, it would cost as much as the body.
  g.fillStyle(FIRE.ink, alpha);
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
  strip(FIRE.deep, 1, -1);
  if (half === "behind") strip(SHADED, 1, -1, turned);
  if (half === "before") {
    strip(FIRE.body, 0.82, 0.1, turned);
    strip(FIRE.pale, -0.42, -0.94, turned);
    // Plates across its belly and back.
    for (let i = 2; i < all.length && !plain; i += 2) {
      const j = all[i],
        shown = turned(j);
      if (shown <= 0 || j.half < 3) continue;
      g.lineStyle(1.4 * size, FIRE.ink, 0.5 * alpha * shown);
      const a = side(j, j.half),
        b = side(j, -j.half);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }
  // Behind the column its horns would stick out past it, on no head.
  if (all.length > 2 && mine(all[0]))
    drakeHead(g, all[0], size, alpha, half === "before");
}

/** Its head along the way it flies: jaws, a brow, swept horns, an eye. */
function drakeHead(
  g: G,
  j: Joint,
  size: number,
  alpha: number,
  horned: boolean,
) {
  const s = (j.nx >= 0 ? 1 : -1) * size * 1.25,
    // Nose along the flight, `up` always the sky's side.
    at = (u: number, v: number) => ({
      x: j.x + j.nx * u * size * 1.25 + j.ny * v * s,
      y: j.y + j.ny * u * size * 1.25 - j.nx * v * s,
    }),
    shape = (pts: [number, number][]) => pts.map(([u, v]) => at(u, v)),
    solid = (pts: [number, number][], color: number) => {
      const out = shape(pts);
      g.lineStyle(5, FIRE.ink, alpha).strokePoints(out, true, true);
      g.fillStyle(color, alpha).fillPoints(out, true);
    };
  // Horns, swept back.
  if (horned)
    solid(
      [
        [2, 9],
        [-9, 14],
        [-25, 20],
        [-12, 8],
        [-3, 5],
      ],
      FIRE.pale,
    );
  // Lower jaw, open.
  solid(
    [
      [-4, -7],
      [8, -10],
      [21, -13],
      [14, -5],
      [2, -2],
    ],
    FIRE.body,
  );
  // Skull and snout.
  solid(
    [
      [-10, -8],
      [-12, 3],
      [-6, 11],
      [4, 12],
      [12, 7],
      [24, 6],
      [29, 1],
      [25, -3],
      [10, -3],
      [0, -8],
    ],
    FIRE.deep,
  );
  g.fillStyle(FIRE.body, alpha).fillPoints(
    shape([
      [-9, 3],
      [-5, 9],
      [4, 10],
      [12, 5],
      [23, 4],
      [10, 2],
    ]),
    true,
  );
  const eye = at(7, 4);
  g.fillStyle(FIRE.ink, alpha).fillEllipse(
    eye.x,
    eye.y,
    9 * size,
    8 * size,
    12,
  );
  g.fillStyle(FIRE.pale, alpha).fillEllipse(
    eye.x,
    eye.y,
    6 * size,
    5 * size,
    12,
  );
}
