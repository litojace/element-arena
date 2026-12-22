import type Phaser from "phaser";
import type { InkCircle } from "../animation/ink-circle";
import type { FinishSoundId } from "../sounds/sound-files";
import { clamp01, easeIn, easeOut, hash, life, pop, span } from "./fx-timing";

/**
 * Knockout finishes: about a second played over an opponent you knock out,
 * in the style of a Keeper (docs/knockout-finishes.md). Looks only.
 *
 * Every finish is a pure function of the time since the knockout, drawn
 * with plain Graphics calls: no texture is made, nothing is loaded and no
 * glow sprite is used, so a match, the Wardrobe's stage and a thumbnail
 * (fx-canvas.ts) draw the same picture and a phone's GPU pays little.
 *
 * Coordinates: (0, 0) is the ground under the fallen fighter, up is
 * negative, one unit is a rig unit (a fighter stands about 90 tall and 60
 * wide). The caller places and scales the layers.
 */
type G = Phaser.GameObjects.Graphics;
type Pt = { x: number; y: number };
const TAU = Math.PI * 2;

export interface KnockoutCue {
  /** Seconds after the knockout. */
  at: number;
  sound: FinishSoundId;
}
export interface KnockoutFinish {
  /** Seconds the full show takes. */
  length: number;
  /** The moment a catalogue tile and Reduce motion hold. */
  still: number;
  /** The room a thumbnail gives it, in units; `feet`: how far down. */
  reach: { w: number; h: number; feet: number };
  /**
   * The full show `t` seconds in, for a knockout that ended the round.
   * `behind` and `front`: layers just behind and just in front of the
   * fallen fighter. `rich`: the extra pieces of High and Medium graphics.
   * `body`: the circle that holds the fallen fighter as it lies, before any
   * lift (left out on a thumbnail, which has no fighter).
   *
   * The next screen starts to come in 1.1 s after the knockout
   * (battle/knockout-pause.ts): what matters is over by then.
   */
  full(
    behind: G,
    front: G,
    t: number,
    rich: boolean,
    body?: Readonly<InkCircle>,
  ): void;
  /** How far off the ground the fallen fighter is held, in units. */
  lift?(t: number): number;
  cues: readonly KnockoutCue[];
  /** Seconds the small version takes. */
  groundLength: number;
  /**
   * The small version, for a knockout while others still fight: flat on the
   * ground, inside the fallen fighter's own footprint (GROUND_REACH), under
   * every danger zone and fighter. Never a ring or an even disc, which are
   * what a danger zone and a safe spot look like.
   */
  ground(g: G, t: number, rich: boolean): void;
  groundCues: readonly KnockoutCue[];
}
/** A fallen fighter of the usual size (they measure 37 to 56 across the
 * champions), lying where most do. */
const USUAL: Readonly<InkCircle> = { x: 6, y: -36, r: 46 };
/** The small version's half width: inside the ring under a fighter (36 px). */
export const GROUND_REACH = 51;
/**
 * Where the small versions' pieces lie: x, y, size. Between the fallen
 * fighter's shadow (which would grey them: it is drawn over this layer) and
 * its ring, in two uneven clumps, so they never read as a ring of their own.
 */
const STREWN: readonly [number, number, number][] = [
  [-39, 9, 6.6],
  [30, 18, 7],
  [-28, 19, 5],
  [43, 9, 5.2],
  [-44, -2, 4],
  [20, 25, 4],
  [-31, 28, 3.4],
  [38, -10, 3.6],
];

/* ------------------------------------------- Cragmuff: Woolly Boulder */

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
) {
  const y = bottom - h * 0.94,
    at = placed(x, y, w, h),
    rock = ROCK.map(at);
  g.fillStyle(STONE, 1).fillPoints(rock, true);
  // Its flat faces: light on the upper left, shade underneath.
  g.fillStyle(STONE_LIGHT, 1).fillPoints(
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
  g.fillStyle(STONE_DARK, 1).fillPoints(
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
    g.fillStyle(color, 1);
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
      g.fillStyle(STONE_DARK, 1).fillEllipse(p.x, p.y, w * k * 2, h * k * 1.5);
    }
  g.lineStyle(2, INK, 0.9);
  for (const crack of CRACKS) g.strokePoints(crack.map(at));
  g.lineStyle(2.4, INK, 1).strokePoints(rock, true, true);
  // The cap: one thick cloud with one edge, over the top third.
  const cap = CAP.map(([u, v, k]) => ({ ...at([u, v]), r: k * w }));
  g.fillStyle(INK, 1);
  for (const p of cap) g.fillCircle(p.x, p.y, p.r + 1.9);
  g.fillStyle(WOOL_SHADE, 1);
  for (const p of cap) g.fillCircle(p.x, p.y, p.r);
  g.fillStyle(WOOL, 1);
  for (const p of cap)
    g.fillCircle(p.x - p.r * 0.1, p.y - p.r * 0.18, p.r * 0.84);
  if (!rich) return;
  g.lineStyle(1.5, WOOL_SHADE, 1);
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
const woollyBoulder: KnockoutFinish = {
  length: 1.35,
  still: 0.4,
  reach: { w: 152, h: 98, feet: 0.84 },
  cues: [{ at: LAND, sound: "story-finish-boulder" }],
  full(behind, front, t, rich, fallen) {
    // A thumbnail's frame is close round the boulder: less room for dust.
    const spread = fallen ? 1 : 0.3,
      body = fallen ?? USUAL,
      x = fallen ? body.x : 0,
      fit = Math.max(0.9, Math.min(1.5, body.r / USUAL.r)),
      w = BOULDER * fit,
      h = w * 0.92;
    // Its shadow gathers under it as it drops.
    const near = span(t, 0, LAND);
    const gone = span(t, BURST, BURST + 0.2);
    behind
      .fillStyle(0x1b120c, 0.34 * near * (1 - gone))
      .fillEllipse(x, 2, w * (0.8 + 1.5 * near), w * (0.8 + 1.5 * near) * 0.36);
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
      // It comes in out of nothing, never at full size in one frame.
      const grow = 0.15 + 0.85 * easeOut(span(t, 0, 0.12));
      boulder(
        front,
        x,
        11 - drop * 135 - hop,
        w * (1 + give) * grow,
        h * (1 - give) * grow,
        rich,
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
        const k = span(t, BURST, 1.2),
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

/* --------------------------------------------- Tidelotl: Royal Bubble */

const DEEP = 0x1f6f9c;
const WATER = 0x7fdcf5;
const PALE = 0xe9fbff;
const CROWN = 0xffd65b;
const CROWN_INK = 0x6a4a12;

/** A water drop, round at the bottom, pointed the way it came from. */
function drop(g: G, x: number, y: number, r: number, turn: number, a: number) {
  if (r < 0.4 || a <= 0) return;
  const tip = (k: number): Pt => ({
    x: x + Math.cos(turn) * r * k,
    y: y + Math.sin(turn) * r * k,
  });
  const side = (s: number, k: number): Pt => ({
    x: x + Math.cos(turn + s) * r * k,
    y: y + Math.sin(turn + s) * r * k,
  });
  g.fillStyle(DEEP, a).fillCircle(x, y, r + 0.9);
  g.fillPoints([tip(2.5), side(1.25, 1.25), side(-1.25, 1.25)], true);
  g.fillStyle(WATER, a).fillCircle(x, y, r);
  g.fillPoints([tip(2), side(1.25, 0.98), side(-1.25, 0.98)], true);
  g.fillStyle(PALE, a).fillCircle(x - r * 0.3, y - r * 0.3, r * 0.36);
}

/** A little gold crown, its band's middle at (x, y). */
function crown(g: G, x: number, y: number, s: number, turn: number, a: number) {
  if (s < 0.05 || a <= 0) return;
  const c = Math.cos(turn),
    n = Math.sin(turn);
  const at = (u: number, v: number): Pt => ({
    x: x + (u * c - v * n) * s,
    y: y + (u * n + v * c) * s,
  });
  const shape = [
    at(-10, 3),
    at(-12, -8),
    at(-5.5, -3),
    at(0, -11),
    at(5.5, -3),
    at(12, -8),
    at(10, 3),
  ];
  g.fillStyle(CROWN, a).fillPoints(shape, true);
  g.lineStyle(1.7 * s, CROWN_INK, a).strokePoints(shape, true, true);
  for (const [u, v] of [
    [-12, -9],
    [0, -12],
    [12, -9],
  ]) {
    const p = at(u, v);
    g.fillStyle(CROWN_INK, a).fillCircle(p.x, p.y, 2.9 * s);
    g.fillStyle(PALE, a).fillCircle(p.x, p.y, 1.8 * s);
  }
}

/** It has closed round them here (s), and pops here. */
const CLOSED = 0.2,
  POP = 0.82;
/** The crown comes down on it here: once the last hit's number has faded
 * (0.65 s, battle/scene-events.ts), which floats up right where it sits. */
const CROWNED = [0.55, 0.66] as const;
/** The bubble's skin stands this far off the fighter in it. */
const ROOM = 6;
/** How high the royal order lifts them, in units: a hand. */
const HAND = 22;
const bubbleLift = (t: number) =>
  t < POP
    ? HAND * easeOut(span(t, 0.14, 0.5)) +
      Math.sin(t * 9) * 1.2 * span(t, 0.4, 0.6)
    : HAND * (1 - easeIn(span(t, POP, POP + 0.16)));
/** The crown of droplets: where each stands over them as it forms. */
const CROWN_DROPS: [number, number][] = [
  [-32, -34],
  [-22, -52],
  [-11, -42],
  [0, -62],
  [11, -42],
  [22, -52],
  [32, -34],
];
const royalBubble: KnockoutFinish = {
  length: 1.35,
  still: 0.75,
  reach: { w: 126, h: 146, feet: 0.94 },
  lift: bubbleLift,
  cues: [
    { at: 0.02, sound: "story-finish-bubble" },
    { at: POP, sound: "story-finish-pop" },
  ],
  full(behind, front, t, rich, body = USUAL) {
    const cx = body.x,
      R = Math.max(44, body.r + ROOM);
    const cy = body.y - bubbleLift(t);
    if (t < POP) {
      const k = pop(span(t, 0, CLOSED));
      const wob = Math.sin(t * 13) * 0.045 * span(t, CLOSED, CLOSED + 0.1);
      // It wobbles outward only: never through the fighter in it.
      const rx = R * k * (1 + Math.max(0, wob)),
        ry = R * k * (1 + Math.max(0, -wob));
      behind.fillStyle(WATER, 0.2).fillEllipse(cx, cy, rx * 2, ry * 2);
      front.fillStyle(WATER, 0.2).fillEllipse(cx, cy, rx * 2, ry * 2);
      // Its skin: a dark edge, the water, a light inside line.
      front.lineStyle(3.6, DEEP, 0.75).strokeEllipse(cx, cy, rx * 2, ry * 2);
      front.lineStyle(2, WATER, 1).strokeEllipse(cx, cy, rx * 2, ry * 2);
      // Light on it, from the upper left, and its answer lower right.
      const arc = (from: number, to: number, r: number) => {
        const pts: Pt[] = [];
        for (let i = 0; i <= 8; i++) {
          const w = from + ((to - from) * i) / 8;
          pts.push({
            x: cx + Math.cos(w) * rx * r,
            y: cy + Math.sin(w) * ry * r,
          });
        }
        return pts;
      };
      front
        .lineStyle(4, 0xffffff, 0.85 * clamp01(k))
        .strokePoints(arc(3.5, 4.25, 0.82));
      front
        .fillStyle(0xffffff, 0.85 * clamp01(k))
        .fillCircle(
          cx + Math.cos(3.28) * rx * 0.82,
          cy + Math.sin(3.28) * ry * 0.82,
          2,
        );
      if (rich) {
        front
          .lineStyle(2.4, 0xffc7ea, 0.6 * clamp01(k))
          .strokePoints(arc(0.3, 1.2, 0.86));
        front
          .lineStyle(1.6, PALE, 0.7 * clamp01(k))
          .strokePoints(arc(0.5, 1, 0.76));
        // Small ones rise beside it.
        for (let i = 0; i < 4; i++) {
          const b = span(t, 0.08 + i * 0.12, 0.56 + i * 0.1),
            a = Math.sin(b * Math.PI);
          if (a <= 0) continue;
          const bx = cx + (i % 2 ? 1 : -1) * (R + 2 + (i % 3) * 3),
            by = -6 - 62 * b;
          front.lineStyle(1.5, DEEP, 0.7 * a).strokeCircle(bx, by, 3 + (i % 3));
          front.fillStyle(PALE, 0.55 * a).fillCircle(bx, by, 2.4 + (i % 3));
        }
      }
      // By royal order: its crown sits on top.
      const down = span(t, ...CROWNED),
        on = pop(down);
      crown(
        front,
        cx,
        cy - ry - 2 - (1 - easeIn(down)) * 13,
        on,
        wob * 2,
        clamp01(on),
      );
      return;
    }
    // Pop: the skin breaks into short arcs that fly out and thin away.
    const burst = span(t, POP, POP + 0.22);
    const top = body.y - HAND;
    if (burst < 1)
      for (let i = 0; i < (rich ? 9 : 6); i++) {
        const w = (i / (rich ? 9 : 6)) * TAU + 0.3,
          d = R + 13 * easeOut(burst);
        front
          .lineStyle(3 * (1 - burst) + 0.5, i % 2 ? PALE : WATER, 1 - burst)
          .lineBetween(
            cx + Math.cos(w - 0.16) * d,
            top + Math.sin(w - 0.16) * d,
            cx + Math.cos(w + 0.16) * d,
            top + Math.sin(w + 0.16) * d,
          );
      }
    // Its droplets make one last crown over them, then fall as rain.
    const form = easeOut(span(t, POP, POP + 0.14)),
      fall = easeIn(span(t, POP + 0.24, 1.35)),
      a = 1 - span(t, 1.18, 1.35);
    CROWN_DROPS.forEach(([dx, dy], i) => {
      const y = top + dy * form + fall * (46 + hash(i) * 14);
      drop(
        front,
        cx + dx * (0.4 + 0.6 * form),
        y,
        (i % 2 ? 4.4 : 3.4) * (0.5 + 0.5 * form),
        -Math.PI / 2,
        a * clamp01(form * 3),
      );
    });
    // The gold one tips off and tumbles beside them.
    const off = span(t, POP, 1.35);
    crown(
      front,
      cx + 38 * easeOut(off),
      top - R - 2 - 14 * Math.sin(off * Math.PI) + 96 * off * off,
      1,
      off * 2.4,
      a,
    );
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.45, sound: "story-finish-pop" }],
  ground(g, t, rich) {
    // A few little bubbles come up beside them, one after another, and pop
    // into drops. Small and uneven on purpose: one big round bubble on the
    // ground would read as a danger zone or a safe spot.
    STREWN.forEach(([x, y, size], i) => {
      if (!rich && i > 3) return;
      const r = size * 0.9,
        born = i * 0.06,
        ends = 0.5 + i * 0.05,
        k = pop(span(t, born, born + 0.2));
      if (t < ends) {
        if (k <= 0) return;
        g.fillStyle(WATER, 0.5 * clamp01(k)).fillCircle(x, y, r * k);
        g.lineStyle(1.4, DEEP, 0.8 * clamp01(k)).strokeCircle(x, y, r * k);
        g.fillStyle(0xffffff, 0.9 * clamp01(k)).fillCircle(
          x - r * 0.3,
          y - r * 0.35,
          r * 0.28 * k,
        );
      } else {
        const p = span(t, ends, ends + 0.3);
        for (const side of [-1, 1])
          drop(
            g,
            x + side * 4.5 * easeOut(p),
            y - 3 * Math.sin(p * Math.PI),
            1.6 * (1 - p * 0.4),
            -Math.PI / 2,
            1 - easeIn(p),
          );
      }
    });
  },
};

/** Each finish by its item's id (packages/shared journey.ts STORY_KNOCKOUTS). */
export const KNOCKOUT_FINISHES: Readonly<Record<string, KnockoutFinish>> = {
  "woolly-boulder-finish": woollyBoulder,
  "royal-bubble-finish": royalBubble,
};

/** The Wardrobe stage's loop: down, the show over them, up again. */
const FALL = 0.35,
  SHOW = 0.5,
  UP = 2.5;
/**
 * `t` seconds into the stage's loop, whether your fighter is down and how
 * far the finish is in (null: not playing). Paused (Reduce motion): the
 * held picture.
 */
export function knockoutPreview(id: string, t: number, paused: boolean) {
  const finish = KNOCKOUT_FINISHES[id];
  if (!finish) return null;
  if (paused) return { finish, down: true, at: finish.still as number | null };
  const at = t - SHOW;
  return {
    finish,
    down: t >= FALL && t < UP,
    at: at >= 0 && at < finish.length ? at : null,
  };
}
