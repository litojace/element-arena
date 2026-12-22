import { clamp01, easeIn, easeOut, hash, pop, span } from "../fx-timing";
import {
  type G,
  type KnockoutFinish,
  type Pt,
  STREWN,
  TAU,
  USUAL,
} from "./finish";

/* Tidelotl's knockout finish: Royal Bubble. */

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
  POP = 0.76;
/** The crown comes down on it here: once the last hit's number has faded
 * (0.65 s, battle/scene-events.ts), which floats up right where it sits. */
const CROWNED = [0.53, 0.62] as const;
/** The last drop and the crown are down and gone here (s): the next screen
 * must not come in over them. */
const OVER = 1.02;
/** Steps of a drawn circle: Phaser's 32 show their corners on the
 * Wardrobe's stage. */
const ROUND = 96;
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
export const royalBubble: KnockoutFinish = {
  length: 1.1,
  still: 0.75,
  reach: { w: 132, h: 146, feet: 0.94 },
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
      behind.fillStyle(WATER, 0.2).fillEllipse(cx, cy, rx * 2, ry * 2, ROUND);
      front.fillStyle(WATER, 0.2).fillEllipse(cx, cy, rx * 2, ry * 2, ROUND);
      // Its skin: a dark edge, the water, a light inside line.
      front
        .lineStyle(3.6, DEEP, 0.75)
        .strokeEllipse(cx, cy, rx * 2, ry * 2, ROUND);
      front.lineStyle(2, WATER, 1).strokeEllipse(cx, cy, rx * 2, ry * 2, ROUND);
      // Light on it, from the upper left, and its answer lower right.
      const arc = (from: number, to: number, r: number) => {
        const pts: Pt[] = [];
        for (let i = 0; i <= 14; i++) {
          const w = from + ((to - from) * i) / 14;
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
    const form = easeOut(span(t, POP, POP + 0.08)),
      fall = easeIn(span(t, POP + 0.06, OVER)),
      a = 1 - span(t, OVER - 0.1, OVER);
    CROWN_DROPS.forEach(([dx, dy], i) => {
      const y = top + dy * form + fall * (78 + hash(i) * 16);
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
    const off = span(t, POP, OVER);
    crown(
      front,
      cx + 38 * easeOut(off),
      top - R - 2 - 10 * Math.sin(off * Math.PI) + R * 1.9 * off * off,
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
