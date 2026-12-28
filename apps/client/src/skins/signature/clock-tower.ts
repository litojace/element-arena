import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  billow,
  contactShadow,
  outOf,
  roundOff,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Clock-tower (Steamworks' finale): a brick tower with a brass clock grinds
 * up out of the floor at the winner's left. Its hands race round to twelve,
 * the bell under its roof swings and rings three times, cogs turn in its
 * window; it sinks back down.
 *
 * Seconds: up at 0.42, the hands meet at 0.75 and the bell rings then, at
 * 1.3 and at 1.85; down from 2.4 to 2.92.
 */
const LENGTH = 3;
/** Drawn a little larger than it shows, to keep to an Epic's room. */
const SIZE = 0.9;
const STRIKES = [0.75, 1.3, 1.85];

const BRICK = { ink: 0x3a2130, base: 0xa6604e, lit: 0xcf8a68, shade: 0x6f3b41 };
const STONE = { ink: 0x3a2130, base: 0xd9c3a0, lit: 0xf6e8c8, shade: 0xa28a72 };
const BRASS = { ink: 0x5a320c, base: 0xe2a23a, lit: 0xffe39a, shade: 0xa8671e };
const ROOF = { ink: 0x17303a, base: 0x2f7f86, lit: 0x6fc3b8, shade: 0x1d5360 };
const FACE = 0xfff6dc;

/** The tower's middle and its height; everything on it is measured up it. */
const AT = -92;
const TALL = 158;

/** How far it stands out of the floor. */
const outAt = (t: number) =>
  easeOut(span(t, 0.02, 0.42)) * (1 - smoothstep(2.4, 2.92, t) ** 1.2);
/** The bell's swing: a push at every stroke, dying away. */
const swingAt = (t: number) =>
  STRIKES.reduce((a, at) => {
    const q = t - at + 0.09;
    return q <= 0
      ? a
      : a + 0.5 * Math.exp(-q * 2.6) * Math.sin(q * 11.4) * Math.min(1, q * 9);
  }, 0);

type Place = (x: number, up: number) => Pt;

function box(
  pen: Pen,
  at: Place,
  s: Stage,
  [x0, x1, y0, y1]: number[],
  tone: typeof BRICK,
) {
  const w = x1 - x0;
  pen.solid(
    [at(x0, y0), at(x0, y1), at(x1, y1), at(x1, y0)],
    tone.base,
    tone.ink,
    1.9 * s.u,
  );
  pen.fill(
    [at(x0, y0), at(x0, y1), at(x0 + w * 0.2, y1), at(x0 + w * 0.2, y0)],
    tone.lit,
  );
  pen.fill(
    [at(x1 - w * 0.26, y0), at(x1 - w * 0.26, y1), at(x1, y1), at(x1, y0)],
    tone.shade,
  );
}

/** A cog's outline round (x, up): `n` teeth. */
const cog = (
  at: Place,
  x: number,
  up: number,
  r: number,
  n: number,
  turn: number,
) =>
  Array.from({ length: n * 4 }, (_, i) => {
    const a = (i / (n * 4)) * TAU + turn,
      d = i % 4 < 2 ? r : r * 0.76;
    return at(x + Math.cos(a) * d, up + Math.sin(a) * d);
  });

function body(pen: Pen, at: Place, s: Stage, t: number, plain: boolean) {
  // Foot, shaft, the ledge under the clock.
  box(pen, at, s, [-25, 25, -2, 11], STONE);
  box(pen, at, s, [-19, 19, 11, 104], BRICK);
  if (!plain)
    for (let i = 0; i < 11; i++) {
      const up = 16 + (i % 4) * 9 + (i > 6 ? 48 : 0),
        x = [-14, -3, 9][(i * 2) % 3];
      pen.fill(
        [at(x, up), at(x, up + 3.6), at(x + 7, up + 3.6), at(x + 7, up)],
        i % 2 ? BRICK.shade : BRICK.lit,
        0.55,
      );
    }
  // An arched window with two cogs turning in it.
  const arch = [
    at(-10.5, 17),
    ...Array.from({ length: 9 }, (_, i) =>
      at(
        -10.5 * Math.cos((i * Math.PI) / 8),
        36 + 10.5 * Math.sin((i * Math.PI) / 8),
      ),
    ),
    at(10.5, 17),
  ];
  pen.solid(arch, 0x2a1a2b, STONE.base, 2.6 * s.u);
  pen.fill(cog(at, -2.5, 34, 8.2, 8, t * 2.6), BRASS.base);
  pen.fill(cog(at, 4.5, 23.4, 6, 6, -t * 3.5 + 0.3), BRASS.shade);
  pen.spot(at(-2.5, 34), 2.4 * s.u, 0x2a1a2b);
  pen.spot(at(4.5, 23.4), 1.8 * s.u, 0x2a1a2b);
  box(pen, at, s, [-24, 24, 100, 106], STONE);
}

function clock(pen: Pen, at: Place, s: Stage, t: number, plain: boolean) {
  const c = { x: 0, up: 76 },
    ring = (r: number, n = plain ? 16 : 28) =>
      Array.from({ length: n }, (_, i) =>
        at(
          c.x + Math.cos((i / n) * TAU) * r,
          c.up + Math.sin((i / n) * TAU) * r,
        ),
      ),
    // A nod of light on the face as the bell rings.
    lit = STRIKES.reduce(
      (a, k) => a + Math.sin(Math.PI * span(t, k - 0.04, k + 0.3)),
      0,
    );
  pen.solid(ring(21.5), BRASS.base, BRASS.ink, 1.9 * s.u);
  pen.fill(
    ring(21.5).filter((p) => p.x <= at(-3, 0).x),
    BRASS.lit,
  );
  pen.fill(ring(17), BRASS.ink);
  pen.fill(ring(16), FACE);
  if (lit > 0) pen.fill(ring(16), 0xffdf7a, 0.55 * lit);
  for (let i = 0; i < 12; i += plain ? 3 : 1) {
    const a = (i / 12) * TAU,
      r0 = i % 3 ? 13 : 11.4;
    pen.line(
      [
        at(Math.cos(a) * r0, c.up + Math.sin(a) * r0),
        at(Math.cos(a) * 14.8, c.up + Math.sin(a) * 14.8),
      ],
      (i % 3 ? 1.1 : 1.9) * s.u,
      BRASS.ink,
    );
  }
  const left = (1 - span(t, 0.05, STRIKES[0])) ** 2,
    hand = (a: number, l: number, w: number) => {
      const dx = Math.sin(-a),
        dy = Math.cos(a);
      pen.fill(
        [
          at(-dx * 3 - dy * w, c.up - dy * 3 + dx * w),
          at(dx * l, c.up + dy * l),
          at(-dx * 3 + dy * w, c.up - dy * 3 - dx * w),
        ],
        BRICK.ink,
      );
    };
  hand(left * TAU * 0.35, 9.6, 2.4);
  hand(left * TAU * 3, 14.4, 1.8);
  pen.spot(at(0, c.up), 2.3 * s.u, BRASS.base);
}

/** The open belfry, the bell in it, the roof over both. */
function belfry(pen: Pen, at: Place, s: Stage, t: number, plain: boolean) {
  pen.fill([at(-17, 106), at(-17, 133), at(17, 133), at(17, 106)], 0x2a1a2b);
  const a = swingAt(t),
    hang = (x: number, d: number) =>
      at(
        x * Math.cos(a) + d * Math.sin(a),
        131 - d * Math.cos(a) + x * Math.sin(a),
      ),
    clap = hang(9 * Math.sin(-a * 2.2), 22);
  pen.spot(clap, 2.6 * s.u, BRASS.ink);
  pen.solid(
    roundOff(
      [
        hang(-2.5, 1),
        hang(-6, 6),
        hang(-7, 13),
        hang(-10.5, 19),
        hang(10.5, 19),
        hang(7, 13),
        hang(6, 6),
        hang(2.5, 1),
      ],
      3,
    ),
    BRASS.base,
    BRASS.ink,
    1.6 * s.u,
  );
  pen.fill(
    [
      hang(-4.6, 6),
      hang(-5.6, 13),
      hang(-8, 18),
      hang(-3.4, 18),
      hang(-2.4, 12),
      hang(-2, 5),
    ],
    BRASS.lit,
  );
  if (!plain)
    pen.fill(
      [hang(4.4, 6), hang(5.4, 13), hang(8.4, 18), hang(4.4, 18), hang(3, 12)],
      BRASS.shade,
    );
  for (const x of [-20, 14]) box(pen, at, s, [x, x + 6, 106, 133], STONE);
  // Eaves, the roof's two faces, the ball on its tip.
  const tip = at(0, TALL - 4);
  pen.solid(
    [at(-26, 132), at(-19, 137), tip, at(19, 137), at(26, 132)],
    ROOF.base,
    ROOF.ink,
    1.9 * s.u,
  );
  pen.fill([at(-26, 132), at(-19, 137), tip, at(-7, 132)], ROOF.lit);
  pen.fill([at(9, 132), tip, at(19, 137), at(26, 132)], ROOF.shade);
  pen.spot(at(0, TALL - 2), 4.2 * s.u, BRASS.ink);
  pen.spot(at(0, TALL - 2), 2.9 * s.u, BRASS.lit);
}

/** Sound leaving the bell: short bowed strokes, wider as they go. */
function ringing(g: G, s: Stage, t: number, plain: boolean) {
  for (const at of STRIKES)
    for (let j = 0; j < (plain ? 1 : 2); j++) {
      const k = span(t, at + j * 0.1, at + j * 0.1 + 0.42);
      if (k <= 0 || k >= 1) continue;
      const r = mix(27, 40, easeOut(k)),
        a = Math.sin(Math.PI * k ** 0.7),
        half = 0.52 - 0.12 * j;
      for (const way of [-1, 1]) {
        const arc = Array.from({ length: 8 }, (_, i) => {
          const b = half * ((i / 7) * 2 - 1);
          return s.at({
            x: AT + way * Math.cos(b) * r,
            y: -118 + Math.sin(b) * r,
          });
        });
        g.lineStyle(4.6 * s.u, BRASS.ink, 0.8 * a).strokePoints(arc);
        g.lineStyle(2.3 * s.u, BRASS.lit, a).strokePoints(arc);
      }
    }
}

/** Dust and rubble where it breaks through the floor. */
function rubble(g: G, s: Stage, t: number, plain: boolean) {
  const up = easeOut(span(t, 0, 0.2)),
    stones = faded(g, 1 - smoothstep(2.7, 2.98, t));
  for (let i = 0; i < 9; i++) {
    const b = (i / 8) * Math.PI,
      r = mix(4, 7, hash(i + 2)) * up,
      x = AT + Math.cos(b) * 31,
      y = 3 + Math.sin(b) * 6;
    if (r < 0.4) continue;
    const at = (u: number, v: number) => s.at({ x: x + u * r, y: y + v * r });
    const rim = [
      at(-1, 0.35),
      at(-0.7, -0.5),
      at(0.2, -0.85),
      at(0.9, -0.2),
      at(0.9, 0.4),
    ];
    stones.lineStyle(2.4 * s.u, STONE.ink).strokePoints(rim, true, true);
    stones.fillStyle(STONE.shade).fillPoints(rim, true);
    stones
      .fillStyle(STONE.lit)
      .fillPoints([rim[1], rim[2], rim[3], at(0, -0.1)], true);
  }
  for (const [from, to] of [
    [0.04, 0.95],
    [2.4, 2.98],
  ]) {
    const k = span(t, from, to);
    if (k <= 0 || k >= 1) continue;
    for (let i = 0; i < (plain ? 4 : 7); i++) {
      const way = i % 2 ? 1 : -1,
        r = mix(8, 14, hash(i)) * (0.5 + 0.6 * k);
      g.fillStyle(0xe8d9c4, 0.5 * Math.min(1, k * 6) * (1 - k)).fillPoints(
        billow(r, r * 0.65, i, { n: 30, puffs: 4, roll: k * 2 }).map((p) =>
          s.at({
            x:
              Math.max(-134, AT + way * (18 + 5 * i * (0.4 + easeOut(k)))) +
              p.x * 0.9,
            y: 2 - 9 * k * hash(i + 6) + p.y,
          }),
        ),
        true,
      );
    }
  }
}

export const CLOCK_TOWER: DrawnVictory = {
  length: LENGTH,
  still: 0.85,
  reach: { w: 272, h: 168, feet: 0.726 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      out = outAt(t);
    if (out > 0.01) {
      softPool(
        under,
        s,
        { x: AT + 14, y: 8, w: 96, flat },
        BRICK.ink,
        0.5 * out,
        plain ? 3 : 6,
      );
      contactShadow(under, s, { x: AT, y: 3, w: 52 }, Math.min(1, out * 2));
      // It grinds up: a tremble while it moves.
      const shake = 0.9 * Math.sin(t * 58) * (1 - span(t, 0.3, 0.44)),
        at: Place = (dx, up) =>
          s.at({ x: AT + dx + shake, y: 3 - up + (1 - out) * (TALL + 8) }),
        // Its last inches fade, so no lone tip is left on the floor.
        pen = outOf(
          faded(under, smoothstep(0.03, 0.16, out)),
          s.at({ x: 0, y: 5 }).y,
        );
      body(pen, at, s, t, plain);
      belfry(pen, at, s, t, plain);
      clock(pen, at, s, t, plain);
    }
    rubble(under, s, t, plain);
    ringing(under, s, t, plain);
  },
};
