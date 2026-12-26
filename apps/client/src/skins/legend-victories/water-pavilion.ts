import { smoothstep } from "../../animation/fade-curves";
import { easeOut, leave, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  disc,
  limb,
  solidShape,
  stageAt,
  turned,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";
import { drawCarp } from "./carp-puppet";
import { drawTeu } from "./teu-puppet";

/**
 * Hồn Việt's victory: the pavilion of the water puppets rises out of its pond
 * behind the winner, its lanterns light, and chú Tễu, who opens every show,
 * pops out of the water to wave. Then the show begins: two golden carp leap
 * out of the water on either side.
 *
 * The pond bends round the winner's own ring, so the ring and the Aura on it
 * stay whole and the winner stands on dry floor before the water.
 *
 * Seconds: up by 0.5, lanterns lit by 0.75, the puppet out by 0.8; the carp
 * leap at 1 and are back in the water by 1.72. From 1.8 the pavilion
 * sinks where it came from, the lotus closes, and the pond draws in after it.
 */
const LENGTH = 2.25;
/** When the pavilion starts to sink, and when the pond starts to draw in. */
const SINKS = 1.8,
  DRAINS = 2.02;
/** How far to each side the puppet and the lotus are: past the winner's ring,
 *  and short of a neighbour's own. */
const SIDE = 64;
const TILE = { ink: 0x4a1410, base: 0xc9432c, lit: 0xf07a4a, shade: 0x8c2420 };
const WOOD = { ink: 0x3a160c, base: 0xa3341f, lit: 0xd9603a };
const GOLD = { ink: 0x6a3606, base: 0xf0b63a, lit: 0xffe89a };
const WATER = { deep: 0x1c5a58, base: 0x2f8f86, lit: 0x9fe8d4 };
/** Where the pavilion's posts meet the water, beyond the winner's ring. */
const WATERLINE = -21;

interface Roof {
  /** Its ridge and its eaves: how high, and half how wide. */
  top: number;
  foot: number;
  ridge: number;
  eaves: number;
}
const ROOFS: Roof[] = [
  { top: -90, foot: -73, ridge: 34, eaves: 72 },
  { top: -108, foot: -93, ridge: 13, eaves: 31 },
];

/** A tiled roof with upturned corners. */
function roof(
  g: G,
  s: Stage,
  { top, foot, ridge, eaves }: Roof,
  dy: number,
  plain: boolean,
) {
  const at = (x: number, y: number) => s.at({ x, y: y + dy }),
    slope = (way: number, k: number): Pt => {
      const out = k * k * 0.5 + k * 0.5;
      return at(
        way * mix(ridge, eaves, k),
        mix(top, foot, Math.sin((k * Math.PI) / 2)) -
          9 * Math.max(0, out - 0.62),
      );
    },
    eave = (u: number) => at(u * eaves, foot + 2.6 - 9 * Math.abs(u) ** 5),
    ks = [0, 0.2, 0.4, 0.6, 0.8, 1],
    edge = Array.from({ length: 13 }, (_, i) => eave(1 - i / 6));
  solidShape(
    g,
    [
      ...ks.map((k) => slope(1, k)),
      ...edge,
      ...[...ks].reverse().map((k) => slope(-1, k)),
    ],
    TILE.base,
    TILE.ink,
    1.8 * s.u,
  );
  // Rows of tiles run down it.
  const rows = plain ? 9 : 17;
  for (let i = 0; i <= rows; i++) {
    const u = (i / rows) * 2 - 1,
      shade = i % 2 === 1;
    g.lineStyle(
      (shade ? 1.9 : 1.2) * s.u,
      shade ? TILE.shade : TILE.lit,
      shade ? 0.75 : 0.9,
    ).strokePoints([
      at(u * ridge * 0.97, top + 1.5),
      at(u * mix(ridge, eaves, 0.42), mix(top, foot, 0.62)),
      eave(u * 0.96),
    ]);
  }
  // Gold along the eaves and the ridge, a curl on each corner.
  const gilt = (pts: Pt[]) => {
    g.lineStyle(3.2 * s.u, GOLD.ink).strokePoints(pts);
    g.lineStyle(1.6 * s.u, GOLD.base).strokePoints(pts);
  };
  gilt(edge);
  solidShape(
    g,
    [
      at(-ridge - 3, top - 4),
      at(-ridge, top),
      at(ridge, top),
      at(ridge + 3, top - 4),
      at(ridge, top - 2.4),
      at(-ridge, top - 2.4),
    ],
    GOLD.base,
    GOLD.ink,
    1.2 * s.u,
  );
  for (const way of [-1, 1]) {
    const p = turned(eave(way), 0, s.u);
    gilt([p(0, 0), p(way * 4, -3), p(way * 4, -7), p(way * 1.5, -7.5)]);
  }
}

/** The posts, and the blind the puppeteers stand behind, lit from inside. */
function hall(g: G, s: Stage, dy: number, on: number, plain: boolean) {
  const at = (x: number, y: number) => s.at({ x, y: y + dy }),
    box = (x0: number, y0: number, x1: number, y1: number) => [
      at(x0, y0),
      at(x1, y0),
      at(x1, y1),
      at(x0, y1),
    ],
    foot = WATERLINE + 6;
  solidShape(g, box(-52, -74, 52, foot), 0x24524a, TILE.ink, 1.4 * s.u);
  g.fillStyle(0xffd27a, 0.2 + 0.3 * on).fillPoints(box(-52, -74, 52, foot));
  for (let y = -68; y < foot; y += plain ? 8 : 4.4)
    g.lineStyle(1.3 * s.u, 0x1c4038, 0.7).strokePoints([at(-52, y), at(52, y)]);
  for (const x of [-54, -32, 32, 54]) {
    solidShape(
      g,
      box(x - 3.2, -76, x + 3.2, foot),
      WOOD.base,
      WOOD.ink,
      1.4 * s.u,
    );
    g.fillStyle(WOOD.lit).fillPoints(box(x - 2.6, -74, x - 0.8, foot), true);
  }
  // Carved gold board under the eaves.
  solidShape(g, box(-56, -78, 56, -70), GOLD.base, GOLD.ink, 1.2 * s.u);
  if (!plain)
    for (let i = -5; i <= 5; i++)
      g.lineStyle(1.2 * s.u, GOLD.ink, 0.8).strokePoints(
        [
          [-3.6, -72],
          [-1.6, -76],
          [1, -73],
          [3.4, -76],
        ].map(([x, y]) => at(i * 10 + x, y)),
      );
}

function lantern(g: G, s: Stage, hook: Pt, t: number, on: number) {
  const p = turned(s.at(hook), 0.12 * Math.sin(t * 4 + hook.x), s.u),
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

/** The pond, a crescent behind the winner's ring and at its sides. */
function pond(g: G, s: Stage, t: number, on: number, plain: boolean) {
  const full = leave(t, DRAINS, LENGTH);
  if (full <= 0) return;
  const bank = Array.from({ length: 25 }, (_, i) => {
      const a = mix(0.16, Math.PI - 0.16, i / 24);
      return { x: Math.cos(a) * 71, y: 3 - Math.sin(a) * 27 };
    }),
    at = bank.map(s.at),
    band = (wide: number) =>
      limb(
        at,
        (k) => (0.8 + wide * Math.sin(Math.PI * k) ** 0.4) * full * s.u,
        30,
      );
  g.fillStyle(WATER.deep, 0.95).fillPoints(band(11.4), true);
  g.fillStyle(WATER.base).fillPoints(band(9.6), true);
  // It widens at its ends, round the puppet and the lotus.
  for (const x of [-SIDE, SIDE]) {
    const c = s.at({ x, y: -2 });
    for (const [w, h, tone, alpha] of [
      [31, 11, WATER.deep, 0.95],
      [28.6, 9, WATER.base, 1],
    ])
      g.fillStyle(tone, alpha).fillEllipse(
        c.x,
        c.y,
        w * full * s.u,
        h * full * s.u,
        26,
      );
  }
  // The lanterns' light on it, broken by the ripples.
  if (!plain)
    for (const x of [-43, 43])
      for (let i = 0; i < 3; i++) {
        const c = s.at({
          x: x + 2 * Math.sin(t * 5 + i * 2 + x),
          y: -20 + i * 3.4,
        });
        g.fillStyle(0xffc45a, 0.6 * on).fillEllipse(
          c.x,
          c.y,
          (13 - i * 3) * s.u,
          1.9 * s.u,
          12,
        );
      }
  // Rings spread where things come out of it.
  for (const [x, y, wide, late] of [
    [-54, -16, 13, 0],
    [54, -16, 13, 0.3],
    [SIDE, -2, 13, 0.6],
    [-SIDE, -3, 12, 0.15],
  ]) {
    const k = (t * 0.9 + late) % 1,
      c = s.at({ x, y });
    g.lineStyle(
      1.2 * s.u,
      WATER.lit,
      0.8 * full * Math.sin(Math.PI * k),
    ).strokePoints(
      Array.from({ length: 17 }, (_, i) => ({
        x:
          c.x + Math.cos((i / 16) * 2 * Math.PI) * wide * (0.4 + 0.6 * k) * s.u,
        y: c.y + Math.sin((i / 16) * 2 * Math.PI) * 4 * (0.4 + 0.6 * k) * s.u,
      })),
    );
  }
}
/** The water's edge in front of the puppet: it stands in the pond. */
function ripple(g: G, s: Stage, t: number) {
  const on = span(t, 0.5, 0.7) * leave(t, 2.04, 2.14),
    c = s.at({ x: SIDE, y: -3 }),
    wide = (20 + 1.2 * Math.sin(t * 6)) * s.u,
    lip = Array.from({ length: 13 }, (_, i) => {
      const a = (Math.PI * i) / 12;
      return {
        x: c.x + (Math.cos(a) * wide) / 2,
        y: c.y + Math.sin(a) * 2.6 * s.u,
      };
    });
  g.fillStyle(WATER.base, on).fillPoints(lip, true);
  g.lineStyle(1.3 * s.u, WATER.lit, 0.9 * on).strokePoints(lip);
}
/** A lotus on its leaf, at the pond's left. */
function lotus(g: G, s: Stage, t: number) {
  const up = pop(span(t, 0.4, 0.68)) * leave(t, 1.84, 2.1);
  if (up <= 0) return;
  const c = s.at({ x: -SIDE, y: -4 });
  g.fillStyle(0x1d3a1c).fillEllipse(
    c.x,
    c.y,
    25 * up * s.u,
    7.6 * up * s.u,
    22,
  );
  g.fillStyle(0x4f9a45).fillEllipse(
    c.x,
    c.y,
    22 * up * s.u,
    5.6 * up * s.u,
    22,
  );
  const o = s.at({ x: -SIDE, y: -5 });
  for (const [a, l] of [
    [-1.1, 12],
    [1.1, 12],
    [-0.6, 15],
    [0.6, 15],
    [0, 17],
  ]) {
    const p = turned(o, a * easeOut(up), s.u * up);
    solidShape(
      g,
      [p(0, 0), p(-4.4, -l * 0.55), p(0, -l), p(4.4, -l * 0.55)],
      a ? 0xff9ac0 : 0xffc6da,
      0x7a2348,
      1.1 * s.u,
    );
  }
}

export const WATER_PAVILION: DrawnVictory = {
  length: LENGTH,
  still: 1.36,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      outOfWater = (level: number) =>
        aboveFloor(under, s.at({ x: 0, y: level }).y),
      house = outOfWater(WATERLINE),
      dy =
        96 * (1 - easeOut(span(t, 0.02, 0.5)) * leave(t, SINKS, DRAINS + 0.1)),
      on = smoothstep(0.55, 0.75, t) * leave(t, SINKS, DRAINS);
    pond(faded(under, span(t, 0, 0.14)), s, t, on, plain);
    hall(house, s, dy, on, plain);
    for (const way of [-1, 1])
      lantern(house, s, { x: way * 43, y: -71 + dy }, t, on);
    for (const r of ROOFS) roof(house, s, r, dy, plain);
    for (const way of [-1, 1]) drawCarp(under, s, way, t, 1, plain);
    lotus(under, s, t);
    drawTeu(outOfWater(-3), s, { x: SIDE, y: -3 }, t, [0.46, SINKS]);
    ripple(under, s, t);
  },
};
