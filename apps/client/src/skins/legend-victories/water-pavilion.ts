import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  disc,
  solidShape,
  stageAt,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Hồn Việt's victory: the pavilion of the water puppets rises out of its pond
 * behind the winner, its lanterns light, and a puppet pops up beside it to
 * wave.
 *
 * Seconds: up by 0.5, lanterns lit by 0.75, the puppet out by 0.95; it fades
 * from 1.6.
 */
const LENGTH = 2;
const TILE = { ink: 0x4a1410, base: 0xc9432c, lit: 0xf07a4a, shade: 0x8c2420 };
const WOOD = { ink: 0x3a160c, base: 0xa3341f, lit: 0xd9603a };
const GOLD = { ink: 0x6a3606, base: 0xf0b63a, lit: 0xffe89a };
const WATER = { deep: 0x1c5a58, base: 0x2f8f86, lit: 0x9fe8d4 };

/** A tiled roof with upturned corners: ridge `rw` wide at `top`, eaves `w`
 *  wide at `foot`. */
function roof(
  g: G,
  s: Stage,
  { top, foot, rw, w }: { top: number; foot: number; rw: number; w: number },
  dy: number,
  plain: boolean,
) {
  const at = (x: number, y: number) => s.at({ x, y: y + dy }),
    slope = (way: number, k: number): Pt => {
      const u = k * k * 0.5 + k * 0.5;
      return at(
        way * mix(rw, w, k),
        mix(top, foot, Math.sin((k * Math.PI) / 2)) - 9 * Math.max(0, u - 0.62),
      );
    },
    eave = (u: number) => at(u * w, foot + 2.6 - 9 * Math.abs(u) ** 5),
    ks = [0, 0.2, 0.4, 0.6, 0.8, 1],
    us = Array.from({ length: 13 }, (_, i) => 1 - i / 6),
    shape = [
      ...ks.map((k) => slope(1, k)),
      ...us.map(eave),
      ...[...ks].reverse().map((k) => slope(-1, k)),
    ];
  solidShape(g, shape, TILE.base, TILE.ink, 1.8 * s.u);
  // Rows of tiles run down it, lit from the left.
  const n = plain ? 9 : 17;
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * 2 - 1,
      a = at(u * rw * 0.97, top + 1.5),
      b = eave(u * 0.96),
      m = at(u * mix(rw, w, 0.42), mix(top, foot, 0.62));
    g.lineStyle(
      (i % 2 ? 1.9 : 1.2) * s.u,
      i % 2 ? TILE.shade : TILE.lit,
      i % 2 ? 0.75 : 0.9,
    ).strokePoints([a, m, b]);
  }
  // Gold along the eaves and the ridge, a curl on each corner.
  g.lineStyle(3.4 * s.u, GOLD.ink).strokePoints(us.map(eave));
  g.lineStyle(1.7 * s.u, GOLD.base).strokePoints(us.map(eave));
  solidShape(
    g,
    [
      at(-rw - 3, top - 4),
      at(-rw, top),
      at(rw, top),
      at(rw + 3, top - 4),
      at(rw, top - 2.4),
      at(-rw, top - 2.4),
    ],
    GOLD.base,
    GOLD.ink,
    1.2 * s.u,
  );
  for (const way of [-1, 1]) {
    const c = eave(way),
      p = turned(c, 0, s.u);
    g.lineStyle(2.8 * s.u, GOLD.ink).strokePoints([
      p(0, 0),
      p(way * 4, -3),
      p(way * 4, -7),
      p(way * 1.5, -7.5),
    ]);
    g.lineStyle(1.4 * s.u, GOLD.base).strokePoints([
      p(0, 0),
      p(way * 4, -3),
      p(way * 4, -7),
      p(way * 1.5, -7.5),
    ]);
  }
}

function hall(g: G, s: Stage, dy: number, on: number, plain: boolean) {
  const at = (x: number, y: number) => s.at({ x, y: y + dy }),
    box = (x0: number, y0: number, x1: number, y1: number) => [
      at(x0, y0),
      at(x1, y0),
      at(x1, y1),
      at(x0, y1),
    ];
  // The blind the puppeteers stand behind, lit from inside.
  solidShape(g, box(-54, -70, 54, 6), 0x24524a, TILE.ink, 1.4 * s.u);
  g.fillStyle(0xffd27a, 0.22 + 0.3 * on).fillPoints(box(-54, -70, 54, 6), true);
  for (let y = -66; y < 4; y += plain ? 8 : 4.4)
    g.lineStyle(1.3 * s.u, 0x1c4038, 0.7).strokePoints([at(-54, y), at(54, y)]);
  for (const x of [-56, -33, 33, 56]) {
    solidShape(
      g,
      box(x - 3.2, -74, x + 3.2, 8),
      WOOD.base,
      WOOD.ink,
      1.4 * s.u,
    );
    g.fillStyle(WOOD.lit).fillPoints(box(x - 2.6, -72, x - 0.8, 6), true);
  }
  // Carved gold board under the eaves.
  solidShape(g, box(-58, -76, 58, -68), GOLD.base, GOLD.ink, 1.2 * s.u);
  if (!plain)
    for (let i = -5; i <= 5; i++)
      g.lineStyle(1.2 * s.u, GOLD.ink, 0.8).strokePoints(
        [
          [-3.6, -70],
          [-1.6, -74],
          [1, -71],
          [3.4, -74],
        ].map(([x, y]) => at(i * 10.4 + x, y)),
      );
}

function lamp(g: G, s: Stage, x: number, y: number, t: number, on: number) {
  const p = turned(s.at({ x, y }), 0.12 * Math.sin(t * 4 + x), s.u),
    c = p(0, 12);
  g.fillStyle(0xffd27a, 0.2 * on);
  for (const r of [15, 11]) disc(g, c.x, c.y, r * s.u);
  g.lineStyle(1.3 * s.u, GOLD.ink).strokePoints([p(0, 0), p(0, 5)]);
  solidShape(
    g,
    [
      p(-3, 5),
      p(3, 5),
      p(6, 9),
      p(6, 15),
      p(3, 19),
      p(-3, 19),
      p(-6, 15),
      p(-6, 9),
    ],
    0xd92f2b,
    0x4a0b16,
    1.3 * s.u,
  );
  g.fillStyle(0xffe89a, 0.85 * on).fillEllipse(c.x, c.y, 6 * s.u, 10 * s.u, 14);
  g.lineStyle(1.5 * s.u, GOLD.base).strokePoints([p(0, 19), p(0, 25)]);
}

/** Chú Tễu, the puppet who opens every show: two buns, a round belly. */
function puppet(g: G, s: Stage, t: number) {
  const up = pop(span(t, 0.72, 0.98));
  if (up <= 0) return;
  const o = s.at({ x: 78, y: mix(34, 0, up) + 1.4 * Math.sin(t * 6) }),
    p = turned(o, 0.07 * Math.sin(t * 7), s.u),
    ink = 0x3a160c,
    skin = 0xf2a66a,
    ball = (x: number, y: number, r: number, tone: number, line = 1.2) => {
      const c = p(x, y);
      g.fillStyle(ink);
      disc(g, c.x, c.y, (r + line) * s.u);
      g.fillStyle(tone);
      disc(g, c.x, c.y, r * s.u);
    },
    wave = -0.9 + 0.5 * Math.sin(t * 13),
    hand = p(11, -20),
    arm = turned(hand, wave, s.u);
  // Loincloth and belly, one arm up waving.
  solidShape(
    g,
    [p(-10, 6), p(-9, -6), p(9, -6), p(10, 6)],
    0xd92f2b,
    ink,
    1.3 * s.u,
  );
  ball(0, -14, 11, skin);
  solidShape(
    g,
    [arm(0, -2.6), arm(12, -2), arm(12, 2), arm(0, 2.6)],
    skin,
    ink,
    1.2 * s.u,
  );
  solidShape(
    g,
    [p(-11, -20), p(-15, -11), p(-11, -9), p(-7, -17)],
    skin,
    ink,
    1.2 * s.u,
  );
  g.fillStyle(0xd92f2b).fillPoints(
    [p(-8, -21), p(-4, -23), p(6, -8), p(2, -6)],
    true,
  );
  ball(-7, -45, 3.4, 0x2a1a16);
  ball(7, -45, 3.4, 0x2a1a16);
  ball(0, -34, 10.5, skin);
  g.fillStyle(0xe8604a, 0.7);
  for (const x of [-6, 6]) {
    const c = p(x, -31);
    disc(g, c.x, c.y, 2 * s.u);
  }
  g.lineStyle(1.3 * s.u, ink);
  for (const x of [-4, 4])
    g.strokePoints([p(x - 2, -35), p(x, -37), p(x + 2, -35)]);
  g.strokePoints([p(-4, -30), p(-1.5, -27.6), p(1.5, -27.6), p(4, -30)]);
}

/** The pond: still water with rings where things come out of it. */
function pond(g: G, s: Stage, t: number, a: number) {
  const c = s.at({ x: 0, y: -1 }),
    oval = (w: number, h: number, tone: number, al: number) =>
      g.fillStyle(tone, al * a).fillEllipse(c.x, c.y, w * s.u, h * s.u, 40);
  oval(196, 17, WATER.deep, 0.9);
  oval(188, 13.5, WATER.base, 1);
  for (const [x, w, d] of [
    [-62, 34, 0],
    [78, 30, 0.4],
    [-20, 26, 0.7],
    [44, 24, 0.2],
  ]) {
    const k = (t * 0.9 + d) % 1,
      q = s.at({ x, y: -1 });
    g.lineStyle(
      1.3 * s.u,
      WATER.lit,
      0.8 * a * Math.sin(Math.PI * k),
    ).strokePoints(
      Array.from({ length: 19 }, (_, i) => ({
        x: q.x + Math.cos((i / 18) * 6.2832) * w * (0.4 + 0.6 * k) * 0.6 * s.u,
        y: q.y + Math.sin((i / 18) * 6.2832) * 3.4 * (0.4 + 0.6 * k) * s.u,
      })),
    );
  }
}
/** A lotus and its leaf at the pond's left. */
function lotus(g: G, s: Stage, t: number) {
  const up = pop(span(t, 0.5, 0.8));
  if (up <= 0) return;
  const c = s.at({ x: -84, y: -2 });
  g.fillStyle(0x1d3a1c).fillEllipse(c.x, c.y, 27 * up * s.u, 8 * up * s.u, 22);
  g.fillStyle(0x4f9a45).fillEllipse(c.x, c.y, 24 * up * s.u, 6 * up * s.u, 22);
  const o = s.at({ x: -84, y: -3 });
  for (const [a, l] of [
    [-1.1, 13],
    [1.1, 13],
    [-0.6, 16],
    [0.6, 16],
    [0, 18],
  ]) {
    const p = turned(o, a * easeOut(up), s.u * up);
    solidShape(
      g,
      [p(0, 0), p(-4.6, -l * 0.55), p(0, -l), p(4.6, -l * 0.55)],
      a ? 0xff9ac0 : 0xffc6da,
      0x7a2348,
      1.1 * s.u,
    );
  }
}

export const WATER_PAVILION: DrawnVictory = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 200, h: 116, feet: 10 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(1.6, LENGTH, t),
      g = aboveFloor(faded(under, a), s.at({ x: 0, y: 0 }).y),
      dy = 118 * (1 - easeOut(span(t, 0.02, 0.5))),
      on = smoothstep(0.58, 0.76, t);
    pond(under, s, t, a * span(t, 0, 0.14));
    hall(g, s, dy, on, plain);
    for (const way of [-1, 1]) lamp(g, s, way * 45, -70 + dy, t, on);
    roof(g, s, { top: -92, foot: -72, rw: 44, w: 78 }, dy, plain);
    roof(g, s, { top: -111, foot: -95, rw: 20, w: 46 }, dy, plain);
    if (!plain) lotus(faded(under, a), s, t);
    puppet(g, s, t);
  },
};
