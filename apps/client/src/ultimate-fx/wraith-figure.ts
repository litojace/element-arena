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
  /** -1 looks left, 1 right; between, it is turning round. */
  face: number;
  /** How far its head is bent forward, 0 to 1. */
  bow: number;
  /** Seconds. */
  time: number;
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
      x: w.x + w.drag.x * s ** 1.4 + 6 * s * Math.sin(w.time * 3.2 - s * 3),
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
          n * (12 + 16 * hash(i * 3.3) + 5 * Math.sin(w.time * 7 + i * 1.7));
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

/**
 * A place on its head as it looks right and as it looks left, how far down it
 * is, and its x between the two while it turns round: its face comes past the
 * front, not from one side to the other at once.
 */
type OnTurn = [right: number, left: number, y: number];
/** From these rows, right down one side and up the other: its left, its right. */
const HOOD_ROWS: [left: number, right: number, y: number][] = [
  [-20, -20, -31],
  [-21.2, -4, -25],
  [-22.2, 10, -18],
  [-22.8, 17, -5],
  [-21.4, 17, 8],
  [-14, 9, 17],
  [-2, -2, 20],
];
const HOLLOW_ROWS: [left: number, right: number, y: number][] = [
  [2, 2, -15],
  [-4, 12, -8],
  [-8, 13.4, 2],
  [-7, 9, 11],
  [1, 1, 14],
];
/**
 * Its outline from those, begun at the foot, where a corner in its line shows
 * least. Looking left it is the other way round, so its sides change places.
 */
function outlineOf(rows: typeof HOOD_ROWS): OnTurn[] {
  const inner = rows.slice(1, -1),
    [tip] = rows,
    foot = rows[rows.length - 1],
    one = ([x, , y]: (typeof rows)[number]): OnTurn => [x, -x, y];
  return [
    one(foot),
    ...inner.map(([l, r, y]): OnTurn => [l, -r, y]).reverse(),
    one(tip),
    ...inner.map(([l, r, y]): OnTurn => [r, -l, y]),
  ];
}
const HOOD = outlineOf(HOOD_ROWS),
  HOLLOW = outlineOf(HOLLOW_ROWS);
/** Where the hood turns up to the light. */
const LIT: OnTurn[] = [
  [-20, 20, -30],
  [-21, 4, -21.5],
  [-22, -10, -13],
  [-20.5, -16, -3.5],
  [-19, -14, 5],
  [-14, -12, -2],
  [-8, -10, -11],
  [4, 4, -17],
  [-4, 13, -24],
];
/** How far down it can bend its head (radians), and lower it. */
const BENDS = 0.8,
  SINKS = 18;
/** A place on its head, `x` from its middle as seen, bent about its neck. */
function bent(w: WraithPose, x: number, y: number): Pt {
  const a = BENDS * w.bow * w.face,
    // The neck sits low at the back of the hood.
    neck = -4 * w.face,
    dx = x - neck,
    dy = y - 14;
  return {
    x: w.x + dx * Math.cos(a) - dy * Math.sin(a) + neck,
    y: w.y + dx * Math.sin(a) + dy * Math.cos(a) + 14 + SINKS * w.bow,
  };
}
/** A place on its head, `x` toward where it looks. */
export const onHead = (w: WraithPose, x: number, y: number) =>
  bent(w, x * w.face, y);

function hood(g: Pen, w: WraithPose, eyes: number, alpha: number) {
  const turned = (1 + w.face) / 2,
    put = (pts: OnTurn[], passes?: number) =>
      rounded(
        pts.map(([right, left, y]) =>
          bent(w, left + (right - left) * turned, y),
        ),
        passes,
      ),
    outer = put(HOOD),
    hollow = put(HOLLOW);
  g.lineStyle(4.6, WRAITH.ink, alpha).strokePoints(outer, true, true);
  g.fillStyle(WRAITH.mid, alpha).fillPoints(outer, true);
  g.fillStyle(WRAITH.lit, alpha).fillPoints(put(LIT, 1), true);
  g.fillStyle(WRAITH.hollow, alpha).fillPoints(hollow, true);
  g.lineStyle(1.8, WRAITH.rim, 0.85 * alpha).strokePoints(hollow, true, true);
  // Two slanted eyes looking down at its prey.
  g.fillStyle(WRAITH.cold, eyes * alpha);
  for (const side of [-1, 1]) {
    const x = 4 * w.face + 4 * side;
    g.fillPoints(
      [
        bent(w, x - 3, side * 1.5),
        bent(w, x - 0.5 * side, -1.8),
        bent(w, x + 3, -side * 1.5),
        bent(w, x, 3),
      ],
      true,
    );
  }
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
