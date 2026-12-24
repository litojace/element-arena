import { clamp01, easeIn, easeOut, hash, life, span } from "../fx-timing";
import {
  type G,
  type KnockoutFinish,
  type Pt,
  STREWN,
  TAU,
  USUAL,
} from "./finish";

/* Cragmuff's knockout finish: Woolly Boulder. */

const INK = 0x3a2620;
const WOOL = 0xfff6e2;
const WOOL_SHADE = 0xe6d2ae;
/** Cragmuff's own stone, lit from the upper left (boss-cragmuff-art.ts). */
const STONE = 0xa39b85;
const STONE_LIGHT = 0xcdc4ab;
const STONE_DARK = 0x79735f;
const MOSS = 0x7f9a4a;
const MOSS_LIGHT = 0xa3bd62;

/** A tuft of wool: a cloud of a few balls with an ink edge. */
function tuft(g: G, x: number, y: number, r: number, turn: number, a = 1) {
  if (r < 0.4 || a <= 0) return;
  const balls: [number, number, number][] = [];
  for (let i = 0; i < 5; i++) {
    const w = turn + (i / 5) * TAU;
    balls.push([
      x + Math.cos(w) * r * 0.5,
      y + Math.sin(w) * r * 0.42,
      r * 0.58,
    ]);
  }
  g.fillStyle(INK, a);
  for (const [bx, by, br] of balls) g.fillCircle(bx, by, br + 1.1);
  g.fillStyle(WOOL_SHADE, a);
  for (const [bx, by, br] of balls) g.fillCircle(bx, by, br);
  g.fillStyle(WOOL, a);
  for (const [bx, by, br] of balls)
    g.fillCircle(bx - br * 0.12, by - br * 0.2, br * 0.8);
}

/** The boulder's outline, in shares of its half width and half height. */
const ROCK: readonly [number, number][] = [
  [-1, 0.1],
  [-0.93, -0.36],
  [-0.64, -0.76],
  [-0.2, -0.96],
  [0.3, -0.94],
  [0.72, -0.68],
  [0.97, -0.24],
  [1, 0.24],
  [0.84, 0.68],
  [0.48, 0.92],
  [-0.46, 0.94],
  [-0.84, 0.62],
];
/** Where its cracks meet. */
const HEART: readonly [number, number] = [0.08, 0.16];
/** The pieces it breaks into, by the corners of ROCK each one keeps. */
const CHUNKS: readonly (readonly number[])[] = [
  [0, 1, 2, 3],
  [3, 4, 5, 6],
  [6, 7, 8, 9],
  [9, 10],
  [10, 11, 0],
];
/** Its two cracks (x, y), from the edge to the heart. */
const CRACKS: readonly (readonly [number, number][])[] = [
  [[0.97, -0.24], [0.66, -0.12], [0.52, 0.1], [0.28, 0.06], HEART],
  [[-0.46, 0.94], [-0.3, 0.62], [-0.36, 0.42], [-0.1, 0.34], HEART],
].map((c) => c.map(([x, y]) => [x, y] as [number, number]));
/** Its wool cap's balls, over the top third, hanging lower on one side:
 * x, y, size (shares of the half width). */
const CAP: readonly [number, number, number][] = [
  [-0.7, -0.62, 0.21],
  [-0.46, -0.5, 0.2],
  [-0.2, -0.64, 0.2],
  [0.06, -0.7, 0.2],
  [0.32, -0.6, 0.21],
  [0.56, -0.42, 0.2],
  [0.76, -0.56, 0.19],
  [-0.56, -0.86, 0.23],
  [-0.24, -1, 0.26],
  [0.12, -1.04, 0.28],
  [0.46, -0.92, 0.26],
  [0.68, -0.74, 0.2],
  [0.2, -0.82, 0.26],
];

/** Points in a boulder of half width `w` and half height `h` at (x, y). */
const placed =
  (x: number, y: number, w: number, h: number) =>
  ([u, v]: readonly [number, number]): Pt => ({ x: x + u * w, y: y + v * h });

/**
 * A real boulder: gray stone, lit from the upper left, two cracks, moss on
 * its shoulder, and a thick cap of wool. `bottom` is where it stands.
 */
function boulder(
  g: G,
  x: number,
  bottom: number,
  w: number,
  h: number,
  rich: boolean,
  a = 1,
) {
  const y = bottom - h * 0.94,
    at = placed(x, y, w, h),
    rock = ROCK.map(at);
  g.fillStyle(STONE, a).fillPoints(rock, true);
  // Its flat faces: light on the upper left, shade underneath.
  g.fillStyle(STONE_LIGHT, a).fillPoints(
    [
      ROCK[0],
      ROCK[1],
      ROCK[2],
      [-0.1, -0.6],
      [-0.16, -0.08],
      [-0.62, 0.14],
    ].map((p) => at(p as [number, number])),
    true,
  );
  g.fillStyle(STONE_DARK, a).fillPoints(
    [
      ROCK[7],
      ROCK[8],
      ROCK[9],
      ROCK[10],
      ROCK[11],
      [-0.4, 0.7],
      [0.42, 0.62],
    ].map((p) => at(p as [number, number])),
    true,
  );
  // Moss on its shoulder.
  for (const [color, dy] of [
    [MOSS, 0],
    [MOSS_LIGHT, -0.05],
  ] as const) {
    g.fillStyle(color, a);
    for (const [u, v, k] of rich
      ? [
          [-0.78, 0.34, 0.15],
          [-0.58, 0.42, 0.17],
          [-0.38, 0.36, 0.12],
          [-0.66, 0.56, 0.12],
        ]
      : [[-0.6, 0.42, 0.2]]) {
      const p = at([u, v + dy]);
      g.fillEllipse(p.x, p.y, w * k * (dy ? 1.3 : 2), h * k * (dy ? 1 : 1.7));
    }
  }
  if (rich)
    for (const [u, v, k] of [
      [0.62, 0.36, 0.05],
      [0.2, 0.5, 0.04],
      [0.74, 0.1, 0.035],
    ]) {
      const p = at([u, v]);
      g.fillStyle(STONE_DARK, a).fillEllipse(p.x, p.y, w * k * 2, h * k * 1.5);
    }
  g.lineStyle(2, INK, 0.9 * a);
  for (const crack of CRACKS) g.strokePoints(crack.map(at));
  g.lineStyle(2.4, INK, a).strokePoints(rock, true, true);
  // The cap: one thick cloud with one edge, over the top third.
  const cap = CAP.map(([u, v, k]) => ({ ...at([u, v]), r: k * w }));
  g.fillStyle(INK, a);
  for (const p of cap) g.fillCircle(p.x, p.y, p.r + 1.9);
  g.fillStyle(WOOL_SHADE, a);
  for (const p of cap) g.fillCircle(p.x, p.y, p.r);
  g.fillStyle(WOOL, a);
  for (const p of cap)
    g.fillCircle(p.x - p.r * 0.1, p.y - p.r * 0.18, p.r * 0.84);
  if (!rich) return;
  g.lineStyle(1.5, WOOL_SHADE, a);
  for (const [u, v] of [
    [-0.42, -0.84],
    [0.12, -1.02],
    [0.5, -0.76],
    [0.02, -0.76],
  ]) {
    const p = at([u, v]);
    g.beginPath()
      .arc(p.x, p.y, w * 0.08, 0.4, Math.PI * 1.5)
      .strokePath();
  }
}

/** A shape with its corners cut by `cut` of each side (0: as it was). */
function chipped(pts: readonly Pt[], cut: number): Pt[] {
  return pts.flatMap((p, i) =>
    [pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]].map(
      (q) => ({ x: p.x + (q.x - p.x) * cut, y: p.y + (q.y - p.y) * cut }),
    ),
  );
}

/** The bare stone coming apart: `k` 0 (whole) → 1 (gone). */
function rubble(g: G, x: number, y: number, w: number, h: number, k: number) {
  // Pieces shrink to lumps as they part, and lie a moment before they go.
  const size = (1 - 0.48 * easeOut(span(k, 0, 0.45))) * (1 - span(k, 0.7, 1));
  if (size < 0.06) return;
  const at = placed(0, 0, w, h);
  CHUNKS.forEach((corners, i) => {
    const pts = [HEART, ...corners.map((c) => ROCK[c])].map(at);
    const cx = pts.reduce((n, p) => n + p.x, 0) / pts.length,
      cy = pts.reduce((n, p) => n + p.y, 0) / pts.length;
    const out = easeOut(span(k, 0, 0.7)),
      side = cx < 0 ? -1 : 1,
      turn = side * out * (0.7 + hash(i) * 1.1),
      c = Math.cos(turn),
      s = Math.sin(turn);
    // Out to its side in a low arc, down onto the ground.
    const far = w * (0.72 + 0.42 * hash(i + 4)),
      px = x + cx + (side * far * 1.15 - cx) * out,
      py =
        y +
        cy * (1 - out) +
        h * (0.62 + 0.3 * hash(i + 2)) * out -
        Math.sin(out * Math.PI) * 24;
    const lump = (scale: number, dx: number, dy: number) =>
      chipped(pts, 0.28 * span(k, 0, 0.3)).map((p) => {
        const u = (p.x - cx) * size * scale + dx,
          v = (p.y - cy) * size * scale + dy;
        return { x: px + u * c - v * s, y: py + u * s + v * c };
      });
    g.fillStyle(i === 0 ? STONE : STONE_DARK, 1);
    const shape = lump(1, 0, 0);
    g.fillPoints(shape, true);
    g.fillStyle(i === 0 ? STONE_LIGHT : STONE, 1);
    g.fillPoints(lump(0.68, -w * 0.05 * size, -w * 0.06 * size), true);
    g.lineStyle(2.2 * size + 0.2, INK, 1).strokePoints(shape, true, true);
  });
}

/** Solid until it has all but shrunk away: a cloud of balls fading as a
 * whole would show every ball's edge through the next. */
const solidUntilSmall = (size: number) => clamp01(size * 3);

/** The boulder lands here (s), and breaks here. */
const LAND = 0.3,
  BURST = 0.52;
/** How high it comes from, and when the last light tufts are down (s): in
 * time for the next screen. */
const FROM = 170,
  OVER = 1.02;
/** Its half width for a fighter of the usual size: about 1.4 fighters wide. */
const BOULDER = 43;
/** Where each tuft of the nest comes to rest: x, y, size. */
const NEST: [number, number, number][] = [
  [-38, 0, 10],
  [-25, 5, 12],
  [-9, 8, 12.5],
  [8, 8, 13],
  [24, 5, 11.5],
  [38, 0, 10],
  [-17, 11, 9],
  [17, 11, 8.5],
];
/** How high each of the last light tufts rises, uneven on purpose. */
const WISPS = [0.35, 0.95, 0.15, 0.7] as const;
export const woollyBoulder: KnockoutFinish = {
  length: 1.35,
  still: 0.4,
  rest: 1.1,
  reach: { w: 152, h: 114, feet: 0.79 },
  cues: [{ at: LAND, sound: "story-finish-boulder" }],
  full(behind, front, t, rich, fallen) {
    // A thumbnail's frame is close round the boulder: less room for dust.
    const spread = fallen ? 1 : 0.3,
      body = fallen ?? USUAL,
      x = fallen ? body.x : 0,
      fit = Math.max(0.9, Math.min(1.5, body.r / USUAL.r)),
      w = BOULDER * fit,
      h = w * 0.92;
    // Its shadow gathers under it as it drops: wide and faint, then small
    // round its edge and dark.
    const near = span(t, 0, LAND);
    const gone = span(t, BURST, BURST + 0.2);
    for (const edge of rich ? [1, 0.6, 0.2, 0] : [0.5, 0]) {
      const wide = w * (0.7 + 1.6 * near) + edge * 46 * (1 - near);
      behind
        .fillStyle(
          0x1b120c,
          (rich ? 0.1 : 0.18) *
            (0.3 + 0.7 * near) *
            span(t, 0, 0.08) *
            (1 - gone),
        )
        .fillEllipse(x, 2, wide, wide * 0.36);
    }
    // Dust thrown out along the ground: a hard landing.
    const dust = span(t, LAND, LAND + 0.5);
    if (dust > 0 && dust < 1)
      for (const side of [-1, 1])
        for (let i = 0; i < (rich ? 6 : 3); i++) {
          const far =
              w * (0.72 + 0.09 * i) + (20 + i * 8) * spread * easeOut(dust),
            size = (20 - i * 1.9) * (0.5 + 0.6 * easeOut(dust)),
            up = (2 + ((i * 7) % 5) * 5) * easeOut(dust);
          (i % 3 === 1 ? behind : front)
            .fillStyle(
              i % 2 ? 0xc9b694 : 0xeadcc0,
              0.85 * (1 - easeIn(dust)) * span(dust, 0, 0.08),
            )
            .fillEllipse(x + side * far, 4 - up, size * 1.35, size);
        }
    // The jolt: short strokes kicked up at either side, gone at once.
    const jolt = span(t, LAND, LAND + 0.16);
    if (jolt > 0 && jolt < 1)
      for (const side of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const a = -0.15 - i * 0.42,
            from = w * (1.12 + 0.2 * easeOut(jolt)),
            to = from + 13 * (1 - jolt) + 2;
          front
            .lineStyle(3, INK, life(jolt, 0, 0.15, 0.5, 1))
            .lineBetween(
              x + side * Math.cos(a) * from,
              Math.sin(a) * from,
              x + side * Math.cos(a) * to,
              Math.sin(a) * to,
            );
        }
    // The nest's far side, behind the fighter who lies in it.
    const out = easeOut(span(t, BURST, BURST + 0.28));
    const end = 1 - easeIn(span(t, 1.12, 1.35));
    if (out > 0 && rich)
      for (const [i, side] of [-1, 0, 1].entries())
        tuft(
          behind,
          x + side * 24 * fit * out,
          -8 - Math.abs(side) * 2,
          12 * fit * end,
          i,
          solidUntilSmall(end),
        );
    if (t < BURST) {
      // Straight down, fast; stone hardly gives: one small hop, then still.
      const drop = 1 - easeIn(near),
        hop = Math.sin(span(t, LAND + 0.02, LAND + 0.13) * Math.PI) * 4,
        give = Math.sin(span(t, LAND, LAND + 0.07) * Math.PI) * 0.07;
      boulder(
        front,
        x,
        11 - drop * FROM - hop,
        w * (1 + give),
        h * (1 - give),
        rich,
        // Out of the air above, at its full size: a stone doesn't grow.
        span(t, 0, 0.08),
      );
      return;
    }
    // It breaks along its cracks, and turns out to be mostly wool: the cap
    // bursts into tufts that settle in a nest round the fighter.
    rubble(front, x, 11 - h * 0.94, w, h, span(t, BURST, BURST + 0.4));
    NEST.forEach(([hx, hy, r], i) => {
      if (!rich && i > 5) return;
      const up = Math.sin(out * Math.PI) * (18 + hash(i) * 18);
      // They start in the cap, so nothing jumps.
      const [cu, cv] = CAP[(i * 5) % CAP.length];
      tuft(
        front,
        x + cu * w * (1 - out) + hx * fit * out,
        (11 - h * 0.94 + cv * h) * (1 - out) + hy * out - up,
        r * fit * (1.3 - 0.3 * out) * end,
        i + out * 2,
        solidUntilSmall(end),
      );
    });
    if (rich)
      // A few light ones drift down last.
      for (let i = 0; i < WISPS.length; i++) {
        const k = span(t, BURST, OVER),
          side = (i - 1.5) * 23 * fit;
        tuft(
          front,
          x + side * easeOut(k) + Math.sin(t * 7 + i * 2) * 4,
          -40 * fit - 60 * easeOut(span(k, 0, 0.45)) * WISPS[i] + 74 * k * k,
          (3.4 + hash(i + 3) * 1.8) * (1 - easeIn(k)),
          i,
          solidUntilSmall(1 - easeIn(k)),
        );
      }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.05, sound: "story-finish-boulder" }],
  ground(g, t, rich) {
    // Tufts of wool puff out from under them and lie scattered.
    const end = 1 - easeIn(span(t, 0.75, 1.1));
    STREWN.forEach(([x, y, r], i) => {
      if (!rich && i > 4) return;
      const k = easeOut(span(t, 0.02 * i, 0.3 + 0.02 * i));
      tuft(g, x * k, y * k, r * k * end, i, solidUntilSmall(k * end));
    });
  },
};
