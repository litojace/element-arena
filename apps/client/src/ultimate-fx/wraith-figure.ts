import { hash } from "../fx-kits";
import type { Pen } from "./cut-at-floor";
import { rounded } from "./rounded";
import type { Pt } from "./solids";

/**
 * The wraith of Duskveil's ultimate: an empty hood with two cold eyes, a
 * cloak that trails behind where it flies, and pale hands. Light falls from
 * the upper left. Tools only.
 */
export const WRAITH = {
  ink: 0x0b0719,
  hollow: 0x120a24,
  shade: 0x241748,
  mid: 0x3e2d75,
  lit: 0x7a65c4,
  rim: 0xc9b6ff,
  bone: 0xe6e0f7,
  steel: 0xe8f3ff,
  steelDark: 0x7f8fc6,
  cold: 0x8dffe6,
  flame: 0x2fcdb4,
};
export interface WraithPose {
  /** The middle of its hood. */
  x: number;
  y: number;
  /** How long its cloak hangs. */
  long: number;
  /** Where its hem is dragged by its flight. */
  drag: Pt;
  /** -1 looks left, 1 right. */
  face: number;
  /** How far its head is bent forward, 0 to 1. */
  bow: number;
  /** Seconds. */
  time: number;
  seed: number;
}
const NODES = 7,
  TAILS = 6;

interface Rib {
  p: Pt;
  /** Across the cloak here, one half width long. */
  side: Pt;
  down: Pt;
}
/** The cloak's line, from the neck to the hem. */
function spine(w: WraithPose): Rib[] {
  const at = (s: number): Pt => ({
      x:
        w.x +
        w.drag.x * s ** 1.4 +
        6 * s * Math.sin(w.time * 3.2 - s * 3 + w.seed),
      y: w.y + 6 + w.long * s + w.drag.y * s ** 1.4,
    }),
    size = Math.min(1, w.long / 40);
  return Array.from({ length: NODES }, (_, i) => {
    const s = i / (NODES - 1),
      p = at(s),
      q = at(s + 0.05),
      d = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      down = { x: (q.x - p.x) / d, y: (q.y - p.y) / d },
      // Shoulders, then falling wider to the hem.
      half = (13 + 12 * Math.min(1, s * 5) + 11 * s) * size;
    return { p, down, side: { x: -down.y * half, y: down.x * half } };
  });
}
/** On the cloak: `v` from its left (1) to its right (-1) edge. */
const across = (r: Rib, v: number): Pt => ({
  x: r.p.x + r.side.x * v,
  y: r.p.y + r.side.y * v,
});

function cloak(g: Pen, w: WraithPose, ribs: Rib[], alpha: number) {
  const hem = ribs[NODES - 1],
    // The torn hem: each tail its own length, blown about.
    torn = Array.from({ length: TAILS * 2 + 1 }, (_, i) => {
      const v = 1 - i / TAILS,
        p = across(hem, v),
        n = i % 2 ? 1 : 0,
        long =
          n *
          (12 +
            16 * hash(i * 3.3 + w.seed) +
            5 * Math.sin(w.time * 7 + i * 1.7));
      return { x: p.x + hem.down.x * long, y: p.y + hem.down.y * long };
    }),
    edge = (v: number) => ribs.map((r) => across(r, v)),
    left = edge(1),
    right = edge(-1).reverse(),
    whole = [...left, ...torn, ...right];
  g.lineStyle(4.6, WRAITH.ink, alpha).strokePoints(whole, true, true);
  g.fillStyle(WRAITH.mid, alpha).fillPoints(whole, true);
  g.fillStyle(WRAITH.shade, alpha).fillPoints(
    [...edge(-0.25), ...torn.slice(-4), ...right],
    true,
  );
  g.fillStyle(WRAITH.lit, alpha).fillPoints(
    [...left, ...torn.slice(0, 2), ...edge(0.62).reverse()],
    true,
  );
  // Deep folds, from the neck to between the tails.
  for (const [v, width] of [
    [0.36, 2.6],
    [-0.02, 3.4],
    [-0.56, 2.6],
  ])
    g.lineStyle(width, WRAITH.ink, 0.55 * alpha).strokePoints(
      ribs.slice(1).map((r) => across(r, v)),
      false,
    );
  g.lineStyle(1.8, WRAITH.rim, 0.9 * alpha).strokePoints(left, false);
}

const HOOD: [number, number][] = [
  [-20, -31],
  [-4, -25],
  [10, -18],
  [17, -5],
  [17, 8],
  [9, 17],
  [-2, 20],
  [-14, 17],
  [-21, 6],
  [-23, -8],
];
const HOLLOW: [number, number][] = [
  [2, -15],
  [12, -8],
  [14, 4],
  [9, 13],
  [1, 14],
  [-7, 8],
  [-8, -5],
];
/** How far down it can bend its head (radians), and lower it. */
const BENDS = 0.8,
  SINKS = 18;
/** A place on its head, `x` toward where it looks, bent about its neck. */
export function onHead(w: WraithPose, x: number, y: number): Pt {
  const a = BENDS * w.bow,
    // The neck sits low at the back of the hood.
    dx = x + 4,
    dy = y - 14;
  return {
    x: w.x + (dx * Math.cos(a) - dy * Math.sin(a) - 4) * w.face,
    y: w.y + dx * Math.sin(a) + dy * Math.cos(a) + 14 + SINKS * w.bow,
  };
}
function hood(g: Pen, w: WraithPose, eyes: number, alpha: number) {
  const put = (pts: [number, number][]) =>
      rounded(pts.map(([x, y]) => onHead(w, x, y))),
    outer = put(HOOD);
  g.lineStyle(4.6, WRAITH.ink, alpha).strokePoints(outer, true, true);
  g.fillStyle(WRAITH.mid, alpha).fillPoints(outer, true);
  // Lit where it turns up to the light.
  g.fillStyle(WRAITH.lit, alpha).fillPoints(
    rounded(
      (w.face > 0
        ? [
            [-20, -30],
            [-4, -24],
            [4, -17],
            [-8, -14],
            [-14, -2],
            [-19, 6],
            [-22, -8],
          ]
        : [
            [20, -30],
            [4, -24],
            [-10, -18],
            [-16, -5],
            [-14, 4],
            [-10, -8],
            [4, -17],
          ]
      ).map(([x, y]) => onHead(w, x * w.face, y)),
      1,
    ),
    true,
  );
  g.fillStyle(WRAITH.hollow, alpha).fillPoints(put(HOLLOW), true);
  g.lineStyle(1.8, WRAITH.rim, 0.85 * alpha).strokePoints(put(HOLLOW), true);
  // Two slanted eyes looking down at its prey.
  for (const [x, tilt] of [
    [0, 1],
    [8, -1],
  ])
    g.fillStyle(WRAITH.cold, eyes * alpha).fillPoints(
      [
        onHead(w, x - 3, -tilt * 1.5),
        onHead(w, x + 0.5, -1.8),
        onHead(w, x + 3, tilt * 1.5),
        onHead(w, x, 3),
      ],
      true,
    );
}

/** Along an arm from its shoulder: `u` toward its hand, `v` across. */
function armLine(from: Pt, to: Pt) {
  const d = Math.hypot(to.x - from.x, to.y - from.y) || 1,
    ux = (to.x - from.x) / d,
    uy = (to.y - from.y) / d;
  return {
    d,
    at: (u: number, v: number): Pt => ({
      x: from.x + ux * u - uy * v,
      y: from.y + uy * u + ux * v,
    }),
  };
}
/** A sleeve from its shoulder. */
function sleeve(g: Pen, from: Pt, to: Pt, size: number, alpha: number) {
  const { d, at: along } = armLine(from, to),
    // From the hand back, and across: `size` of it.
    at = (u: number, v: number) => along(u * size, v * size),
    end = d / size,
    cloth = [
      at(-4, -6),
      at(end - 4, -9),
      at(end - 8, 0),
      at(end - 2, 10),
      at(-4, 6),
    ];
  g.lineStyle(3.8, WRAITH.ink, alpha).strokePoints(cloth, true, true);
  g.fillStyle(WRAITH.mid, alpha).fillPoints(cloth, true);
  g.fillStyle(WRAITH.lit, alpha).fillPoints(
    [at(-4, -6), at(end - 4, -9), at(end - 7, -3), at(-4, -1)],
    true,
  );
}
/** The pale fingers out of it. */
function fingers(g: Pen, from: Pt, to: Pt, size: number, alpha: number) {
  const { d, at } = armLine(from, to);
  for (const [width, tone] of [
    [5.6, WRAITH.ink],
    [3, WRAITH.bone],
  ]) {
    g.lineStyle(width * size, tone, alpha);
    for (const v of [-4, 0, 4])
      line(g, at(d - 5 * size, v * 0.7 * size), at(d + 5 * size, v * size));
  }
}
export const line = (g: Pen, a: Pt, b: Pt) => g.lineBetween(a.x, a.y, b.x, b.y);

/** Its two arms: from its shoulders toward `grips`, growing with its cloak. */
function arms(w: WraithPose, ribs: Rib[], grips: [Pt, Pt]) {
  const size = Math.min(1, Math.max(0, (w.long - 26) / 30));
  return size < 0.05
    ? []
    : [0.8, -0.8].map((v, i) => {
        const from = across(ribs[1], v),
          hand = grips[i];
        return {
          size,
          from,
          to: {
            x: from.x + (hand.x - from.x) * size,
            y: from.y + (hand.y - from.y) * size,
          },
        };
      });
}

/** Its fingers alone, over what it holds before its prey. */
export function wraithHands(
  g: Pen,
  w: WraithPose,
  grips: [Pt, Pt],
  alpha: number,
) {
  for (const { from, to, size } of arms(w, spine(w), grips))
    fingers(g, from, to, size, alpha);
}

/**
 * The whole figure; `grips` are where its left and right hand are. What it
 * holds (`held`) is before its cloak, in its hands and behind its hood.
 */
export function wraithFigure(
  g: Pen,
  w: WraithPose,
  grips: [Pt, Pt],
  eyes: number,
  alpha: number,
  held?: () => void,
) {
  if (alpha <= 0) return;
  const ribs = spine(w),
    both = arms(w, ribs, grips);
  cloak(g, w, ribs, alpha);
  for (const a of both) sleeve(g, a.from, a.to, a.size, alpha);
  held?.();
  for (const a of both) fingers(g, a.from, a.to, a.size, alpha);
  hood(g, w, eyes, alpha);
}
