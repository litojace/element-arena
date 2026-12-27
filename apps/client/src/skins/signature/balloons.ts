import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  limb,
  roundOff,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Balloon (Party's finale): two bunches of balloons bob up from behind the
 * winner, one at each side, bumping, their strings held together low; let
 * go, they climb past the name plate one after another and get small.
 *
 * Seconds: the bunches up at 0.45, let go at 1.1, the last out of sight by
 * 2.9.
 */
const LENGTH = 3;
/** Drawn a little larger than it shows, to keep to an Epic's room. */
const SIZE = 0.92;
const FREE = 1.1;

interface Balloon {
  way: -1 | 1;
  /** Its place in the bunch, from the hand's knot. */
  x: number;
  y: number;
  r: number;
  base: number;
  heart?: boolean;
  goes: number;
  seed: number;
}
const TONES = [0xff4f6d, 0xffcf3f, 0x3fa9f5, 0x63d471, 0xb57bff, 0xff8a3d];
/** Back ones first. A bunch is an egg shape, wide at the top. */
const BUNCH: [number, number, number, number][] = [
  // x (outward), up, size, colour
  [2, 82, 14, 3],
  [28, 80, 13.5, 4],
  [-7, 62, 13, 5],
  [40, 61, 13.5, 1],
  [15, 71, 15.5, 0],
  [25, 52, 14.5, 2],
];
const BALLOONS: Balloon[] = ([-1, 1] as const).flatMap((way) =>
  BUNCH.map(([x, y, r, c], i) => ({
    way,
    x,
    y,
    r: r + hash(i + way) * 1.2,
    base: TONES[(c + (way > 0 ? 2 : 0)) % 6],
    heart: i === 4,
    goes: FREE + 0.07 * ((i * 5) % 6) + (way > 0 ? 0.04 : 0),
    seed: i * 7 + (way > 0 ? 50 : 0),
  })),
);
/** The knot each bunch's strings meet in, low beside the winner. */
const KNOT = 70;

function placeOf(o: Balloon, t: number) {
  const up = span(t, 0.02 + 0.03 * (o.seed % 7), 0.42 + 0.03 * (o.seed % 7)),
    rise = easeOut(up) + 0.07 * Math.sin(up * Math.PI * 2) * (1 - up),
    free = span(t, o.goes, 2.86),
    // They bump and bob while held; loose, each sways its own way.
    bob = Math.sin(t * 3.6 + o.seed),
    sway = Math.sin(t * 2.4 + o.seed * 1.7);
  return {
    x:
      // Loose, they drift out past the name plate's end.
      o.way *
        (KNOT +
          o.x * mix(0.35, 1, rise) * (1 - 0.45 * free) +
          24 * smoothstep(0, 0.4, free)) +
      1.6 * sway * rise +
      6 * free * sway,
    y: 4 - o.y * rise - 1.8 * bob * rise - 66 * free ** 1.25,
    lean: 0.09 * sway + o.way * 0.012 * (o.x - 14) + 0.12 * free * sway,
    // Farther and farther up: smaller, then lost in the air.
    size: mix(0.25, 1, Math.min(1, rise)) * (1 - 0.45 * free),
    shown: 1 - smoothstep(0.6, 0.95, free),
    free,
  };
}

function outline(o: Balloon, plain: boolean): Pt[] {
  if (o.heart)
    return roundOff(
      (
        [
          [0, 1.12],
          [-0.72, 0.42],
          [-1.02, -0.28],
          [-0.72, -0.86],
          [-0.24, -0.86],
          [0, -0.52],
          [0.24, -0.86],
          [0.72, -0.86],
          [1.02, -0.28],
          [0.72, 0.42],
        ] as const
      ).map(([x, y]) => ({ x, y })),
      plain ? 2 : 3,
    );
  const n = plain ? 13 : 22;
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU - Math.PI / 2,
      y = Math.sin(a);
    // An egg on its narrow end.
    return { x: Math.cos(a) * (0.93 - 0.13 * y - 0.05 * y * y), y: y * 1.1 };
  });
}

function balloon(on: G, s: Stage, o: Balloon, t: number, plain: boolean) {
  const p = placeOf(o, t);
  if (p.shown <= 0) return;
  const g = faded(on, p.shown),
    r = o.r * p.size,
    c = Math.cos(p.lean),
    n = Math.sin(p.lean),
    at = (q: Pt): Pt =>
      s.at({
        x: p.x + (q.x * c - q.y * n) * r,
        y: p.y + (q.x * n + q.y * c) * r,
      }),
    ink = mixColour(o.base, 0x1d1030, 0.7),
    shade = mixColour(o.base, 0x2a1250, 0.3),
    lit = mixColour(o.base, 0xffffff, 0.5),
    rim = outline(o, plain),
    spot = (l: [number, number][], tone: number, a = 1) =>
      g.fillStyle(tone, a).fillPoints(
        roundOff(
          l.map(([x, y]) => at({ x, y })),
          plain ? 2 : 3,
        ),
        true,
      );
  // The knot under it, then the skin.
  solidShape(
    g,
    [at({ x: 0, y: 1 }), at({ x: -0.2, y: 1.34 }), at({ x: 0.2, y: 1.34 })],
    shade,
    ink,
    1.1 * s.u,
  );
  solidShape(g, rim.map(at), o.base, ink, 1.6 * s.u);
  // Shade along the lower right, light thrown back inside its edge.
  g.fillStyle(shade).fillPoints(
    [
      ...rim
        .filter((q) => q.x * 0.8 + q.y > 0.42)
        .sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x))
        .map((q) => at({ x: q.x * 0.97, y: q.y * 0.97 })),
      at({ x: 0.1, y: 0.66 }),
      at({ x: 0.56, y: 0.22 }),
    ],
    true,
  );
  spot(
    [
      [-0.68, -0.1],
      [-0.62, -0.56],
      [-0.3, -0.8],
      [-0.34, -0.48],
      [-0.5, -0.14],
    ],
    lit,
  );
  if (!plain)
    spot(
      [
        [-0.52, -0.3],
        [-0.46, -0.58],
        [-0.3, -0.62],
        [-0.36, -0.36],
      ],
      0xffffff,
      0.95,
    );
}

/** Its string: to the knot while held, trailing in a wave once loose. */
function string(on: G, s: Stage, o: Balloon, t: number, plain: boolean) {
  const p = placeOf(o, t);
  if (p.shown <= 0) return;
  const g = faded(on, p.shown),
    top = {
      x: p.x - Math.sin(p.lean) * o.r * p.size * 1.34,
      y: p.y + Math.cos(p.lean) * o.r * p.size * 1.34,
    },
    hand = { x: o.way * KNOT, y: 0 },
    loose = smoothstep(0, 0.16, p.free),
    tail = { x: top.x + 5 * Math.sin(t * 4 + o.seed), y: top.y + 40 * p.size },
    end = {
      x: mix(hand.x, tail.x, loose),
      y: Math.min(6, mix(hand.y, tail.y, loose)),
    },
    n = plain ? 5 : 9,
    line = Array.from({ length: n + 1 }, (_, i) => {
      const k = i / n;
      return s.at({
        x:
          mix(top.x, end.x, k) +
          3 * loose * p.size * Math.sin(k * 8 - t * 7 + o.seed) * k,
        y: mix(top.y, end.y, k),
      });
    });
  g.lineStyle(2.6 * s.u, 0x3a2a4c, 0.75).strokePoints(line);
  g.lineStyle(1.2 * s.u, 0xfff4e0).strokePoints(line);
}

/** A bow round the strings; it comes undone as they are let go. */
function bow(on: G, s: Stage, way: -1 | 1, t: number, plain: boolean) {
  const k = easeOut(span(t, 0.12, 0.42)),
    drop = span(t, FREE, FREE + 0.5),
    shown = 1 - smoothstep(0.6, 1, drop);
  if (k <= 0.04 || shown <= 0) return;
  const g = faded(on, shown),
    size = k,
    at = (x: number, y: number) =>
      s.at({
        x: way * KNOT + x * size * (1 + 0.5 * drop),
        y: 0 - 13 * (1 - drop) + 13 * k * (1 - k) + (y + 7 * drop) * size,
      }),
    tone = way < 0 ? 0xff5f86 : 0x4fb6ff,
    ink = mixColour(tone, 0x1d1030, 0.7);
  for (const d of [-1, 1]) {
    solidShape(
      g,
      limb([at(0, 0), at(d * 4, 6), at(d * 8, 13)], () => 2 * size * s.u, 5),
      tone,
      ink,
      1.2 * s.u,
    );
    solidShape(
      g,
      roundOff([at(0, 0), at(d * 10, -6), at(d * 11, 4)], plain ? 2 : 4),
      d < 0 ? mixColour(tone, 0xffffff, 0.35) : tone,
      ink,
      1.3 * s.u,
    );
  }
}

export const BALLOONS_UP: DrawnVictory = {
  length: LENGTH,
  still: 0.9,
  reach: { w: 262, h: 162, feet: 0.728 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      a = smoothstep(0.05, 0.4, t) * (1 - smoothstep(FREE + 0.2, 2.5, t));
    for (const way of [-1, 1] as const)
      softPool(
        under,
        s,
        { x: way * 86, y: 7, w: 84, flat },
        0x2a1a44,
        0.42 * a,
        plain ? 3 : 6,
      );
    for (const o of BALLOONS) string(under, s, o, t, plain);
    for (const o of BALLOONS) balloon(under, s, o, t, plain);
    for (const way of [-1, 1] as const) bow(under, s, way, t, plain);
  },
};
