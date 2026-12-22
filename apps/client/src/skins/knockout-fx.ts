import type Phaser from "phaser";
import type { FinishSoundId } from "../sounds/sound-files";
import { clamp01, easeIn, easeOut, hash, pop, span } from "./fx-timing";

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
   */
  full(behind: G, front: G, t: number, rich: boolean): void;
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
/** The small version's half width: inside the ring under a fighter (36 px). */
export const GROUND_REACH = 51;
/** The ground plane's flatness, as the fighters' shadows. */
const FLAT = 0.5;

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
const STONE = 0xb98d5e;
const STONE_LIGHT = 0xd9ae78;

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

/** The boulder in its fleece coat, `sx`, `sy` its squash. */
function boulder(
  g: G,
  x: number,
  bottom: number,
  sx: number,
  sy: number,
  rich: boolean,
) {
  const R = 27,
    cy = bottom - R * sy;
  const at = (ux: number, uy: number): Pt => ({
    x: x + ux * R * sx,
    y: cy + uy * R * sy,
  });
  const rim = 11;
  const curls: [Pt, number][] = [];
  for (let i = 0; i < rim; i++) {
    const w = (i / rim) * TAU + 0.2;
    curls.push([at(Math.cos(w) * 0.8, Math.sin(w) * 0.8), 9 + hash(i) * 2.4]);
  }
  g.fillStyle(INK, 1);
  for (const [p, r] of curls) g.fillCircle(p.x, p.y, r + 1.7);
  g.fillStyle(WOOL_SHADE, 1);
  for (const [p, r] of curls) g.fillCircle(p.x, p.y, r);
  g.fillEllipse(x, cy, R * 1.7 * sx, R * 1.7 * sy);
  g.fillStyle(WOOL, 1);
  for (const [p, r] of curls) g.fillCircle(p.x - 1.4, p.y - 2.4, r * 0.82);
  g.fillEllipse(x - 1.5, cy - 3 * sy, R * 1.55 * sx, R * 1.45 * sy);
  // The rock showing through the coat's front: this is a boulder, honest.
  const rock = [
    at(-0.5, 0.02),
    at(-0.24, -0.34),
    at(0.22, -0.32),
    at(0.52, 0.04),
    at(0.36, 0.46),
    at(-0.3, 0.48),
  ];
  g.fillStyle(STONE, 1).fillPoints(rock, true);
  g.fillStyle(STONE_LIGHT, 1).fillPoints(
    [at(-0.5, 0.02), at(-0.24, -0.34), at(0.22, -0.32), at(0.02, -0.02)],
    true,
  );
  g.lineStyle(1.7, INK, 1).strokePoints(rock, true, true);
  g.lineStyle(1.3, INK, 0.7).lineBetween(
    at(0.02, -0.02).x,
    at(0.02, -0.02).y,
    at(0.12, 0.26).x,
    at(0.12, 0.26).y,
  );
  if (!rich) return;
  // Curls in the fleece.
  g.lineStyle(1.3, WOOL_SHADE, 1);
  for (const [ux, uy] of [
    [-0.62, -0.42],
    [0.1, -0.74],
    [0.66, -0.36],
    [-0.72, 0.3],
    [0.74, 0.34],
  ]) {
    const p = at(ux, uy);
    g.beginPath()
      .arc(p.x, p.y, 3.4, 0.4, Math.PI * 1.5)
      .strokePath();
  }
}

/** Solid until it has all but shrunk away: a cloud of balls fading as a
 * whole would show every ball's edge through the next. */
const solidUntilSmall = (size: number) => clamp01(size * 3);

/** The boulder lands here (s), and is all fluff here. */
const LAND = 0.34,
  BURST = 0.5;
/** Where each tuft of the heap comes to rest: x, y, size. */
const HEAP: [number, number, number][] = [
  [-34, 1, 9],
  [-22, 5, 11.5],
  [-8, 8, 12],
  [8, 8, 12.5],
  [22, 5, 11],
  [34, 1, 9.5],
  [-15, 11, 8.5],
  [16, 11, 8],
];
const woollyBoulder: KnockoutFinish = {
  length: 1.5,
  still: 0.4,
  reach: { w: 104, h: 84, feet: 0.82 },
  cues: [{ at: LAND, sound: "finish-boulder" }],
  full(behind, front, t, rich) {
    // Its shadow gathers under it as it drops.
    const near = span(t, 0, LAND);
    const gone = span(t, BURST, BURST + 0.2);
    behind
      .fillStyle(0x1b120c, 0.3 * near * (1 - gone))
      .fillEllipse(0, 0, 26 + 34 * near, (26 + 34 * near) * FLAT * 0.7);
    // The heap's far side, behind the fighter who sits in it.
    const out = easeOut(span(t, BURST, BURST + 0.28));
    const end = 1 - easeIn(span(t, 1.22, 1.5));
    if (out > 0 && rich)
      for (const [i, side] of [-1, 0, 1].entries())
        tuft(
          behind,
          side * 21 * out,
          -7 - Math.abs(side) * 2,
          11 * end,
          i,
          solidUntilSmall(end),
        );
    // Dust kicked out along the ground as it lands.
    const dust = span(t, LAND, LAND + 0.4);
    if (dust > 0 && dust < 1)
      for (const side of [-1, 1])
        for (let i = 0; i < (rich ? 3 : 1); i++)
          behind
            .fillStyle(0xd9c3a0, 0.55 * (1 - dust) * span(dust, 0, 0.12))
            .fillEllipse(
              side * (30 + (16 + i * 9) * easeOut(dust)),
              -2 - i * 4 * dust,
              13 + 8 * dust - i * 2,
              8 + 5 * dust - i,
            );
    if (t < BURST) {
      // Down from above the fighter, a squash as it lands, a wobble back.
      const drop = 1 - easeIn(near);
      const hit = span(t, LAND, BURST);
      const squash = Math.sin(hit * Math.PI) * 0.3;
      // It comes in out of nothing, never at full size in one frame.
      const grow = 0.15 + 0.85 * easeOut(span(t, 0, 0.14));
      boulder(
        front,
        0,
        6 - drop * 120,
        (1 + squash) * grow,
        (1 - squash) * grow,
        rich,
      );
      return;
    }
    // Mostly wool, it turns out: it bursts into tufts that settle in a heap
    // round the fighter's feet.
    // They start where the squashed boulder was, so nothing jumps.
    HEAP.forEach(([hx, hy, r], i) => {
      if (!rich && i > 5) return;
      const up = Math.sin(out * Math.PI) * (16 + hash(i) * 16);
      tuft(
        front,
        hx * (0.62 + 0.38 * out),
        (i % 2 ? -30 : -12) * (1 - out) + hy * out - up,
        r * (1.35 - 0.35 * out) * end,
        i + out * 2,
        solidUntilSmall(end),
      );
    });
    if (rich)
      // A few light ones drift down last.
      for (let i = 0; i < 5; i++) {
        const k = span(t, BURST, 1.35),
          side = (i - 2) * 17;
        tuft(
          front,
          side * easeOut(k) + Math.sin(t * 7 + i * 2) * 4,
          -28 -
            40 * easeOut(span(k, 0, 0.4)) * (0.6 + hash(i + 9) * 0.5) +
            58 * k * k,
          (3 + hash(i + 3) * 1.6) * (1 - easeIn(k)),
          i,
          solidUntilSmall(1 - easeIn(k)),
        );
      }
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.05, sound: "finish-boulder" }],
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
const CLOSED = 0.24,
  POP = 1.02;
/** The bubble: its radius, and its middle over the ground. It holds a
 * toppled fighter, who lies wider than one stands. */
const BUBBLE = 56,
  MIDDLE = 46;
/** How high the royal order lifts them, in units: a hand. */
const HAND = 17;
const bubbleLift = (t: number) =>
  t < POP
    ? HAND * easeOut(span(t, 0.18, 0.62)) +
      Math.sin(t * 9) * 1.2 * span(t, 0.4, 0.6)
    : HAND * (1 - easeIn(span(t, POP, POP + 0.16)));
/** The crown of droplets: where each stands over them as it forms. */
const CROWN_DROPS: [number, number][] = [
  [-27, -62],
  [-18, -76],
  [-9, -68],
  [0, -84],
  [9, -68],
  [18, -76],
  [27, -62],
];
const royalBubble: KnockoutFinish = {
  length: 1.55,
  still: 0.8,
  reach: { w: 128, h: 146, feet: 0.94 },
  lift: bubbleLift,
  cues: [
    { at: 0.02, sound: "finish-bubble" },
    { at: POP, sound: "finish-pop" },
  ],
  full(behind, front, t, rich) {
    const up = bubbleLift(t);
    const cy = -MIDDLE - up;
    if (t < POP) {
      const k = pop(span(t, 0, CLOSED));
      const wob = Math.sin(t * 13) * 0.045 * span(t, CLOSED, CLOSED + 0.1);
      const rx = BUBBLE * k * (1 + wob),
        ry = BUBBLE * k * (1 - wob);
      behind.fillStyle(WATER, 0.2).fillEllipse(0, cy, rx * 2, ry * 2);
      front.fillStyle(WATER, 0.2).fillEllipse(0, cy, rx * 2, ry * 2);
      // Its skin: a dark edge, the water, a light inside line.
      front.lineStyle(3.6, DEEP, 0.75).strokeEllipse(0, cy, rx * 2, ry * 2);
      front.lineStyle(2, WATER, 1).strokeEllipse(0, cy, rx * 2, ry * 2);
      // Light on it, from the upper left, and its answer lower right.
      const arc = (from: number, to: number, r: number) => {
        const pts: Pt[] = [];
        for (let i = 0; i <= 8; i++) {
          const w = from + ((to - from) * i) / 8;
          pts.push({ x: Math.cos(w) * rx * r, y: cy + Math.sin(w) * ry * r });
        }
        return pts;
      };
      front
        .lineStyle(4, 0xffffff, 0.85 * clamp01(k))
        .strokePoints(arc(3.5, 4.25, 0.82));
      front
        .fillStyle(0xffffff, 0.85 * clamp01(k))
        .fillCircle(
          Math.cos(3.28) * rx * 0.82,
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
          const b = span(t, 0.1 + i * 0.16, 0.7 + i * 0.12),
            a = Math.sin(b * Math.PI);
          if (a <= 0) continue;
          const bx = (i % 2 ? 1 : -1) * (BUBBLE + 2 + (i % 3) * 3),
            by = -6 - 62 * b;
          front.lineStyle(1.5, DEEP, 0.7 * a).strokeCircle(bx, by, 3 + (i % 3));
          front.fillStyle(PALE, 0.55 * a).fillCircle(bx, by, 2.4 + (i % 3));
        }
      }
      // By royal order: its crown sits on top.
      const on = pop(span(t, 0.2, 0.42));
      crown(
        front,
        0,
        cy - ry - 2 - (1 - span(t, 0.2, 0.42)) * 12,
        on,
        wob * 2,
        clamp01(on),
      );
      return;
    }
    // Pop: the skin breaks into short arcs that fly out and thin away.
    const burst = span(t, POP, POP + 0.22);
    const top = -MIDDLE - HAND;
    if (burst < 1)
      for (let i = 0; i < (rich ? 9 : 6); i++) {
        const w = (i / (rich ? 9 : 6)) * TAU + 0.3,
          d = BUBBLE + 13 * easeOut(burst);
        front
          .lineStyle(3 * (1 - burst) + 0.5, i % 2 ? PALE : WATER, 1 - burst)
          .lineBetween(
            Math.cos(w - 0.16) * d,
            top + Math.sin(w - 0.16) * d,
            Math.cos(w + 0.16) * d,
            top + Math.sin(w + 0.16) * d,
          );
      }
    // Its droplets make one last crown over them, then fall as rain.
    const form = easeOut(span(t, POP, POP + 0.2)),
      fall = easeIn(span(t, POP + 0.28, 1.55)),
      a = 1 - span(t, 1.36, 1.55);
    CROWN_DROPS.forEach(([dx, dy], i) => {
      const y = top + (dy - top) * form + fall * (46 + hash(i) * 14);
      drop(
        front,
        dx * (0.4 + 0.6 * form),
        y,
        (i % 2 ? 3.6 : 2.8) * (0.5 + 0.5 * form),
        -Math.PI / 2,
        a * clamp01(form * 3),
      );
    });
    // The gold one tips off and tumbles beside them.
    const off = span(t, POP, 1.5);
    crown(
      front,
      34 * easeOut(off),
      top - BUBBLE - 2 - 14 * Math.sin(off * Math.PI) + 96 * off * off,
      1,
      off * 2.4,
      a,
    );
  },
  groundLength: 1.1,
  groundCues: [{ at: 0.45, sound: "finish-pop" }],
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
