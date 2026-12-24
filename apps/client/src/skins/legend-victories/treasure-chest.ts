import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, pop, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  contactShadow,
  curveAt,
  cutStar,
  disc,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Sky Pirates' victory: an iron-bound chest heaves up at the captain's side,
 * its lid is thrown back, and doubloons leap out of it, over the captain's
 * head and down into a heap on the other side.
 *
 * Seconds: up at 0.28, open by 0.46, coins in the air 0.4 to 1.35, the heap
 * whole at 1.4; all of it fades together from 1.6.
 */
const LENGTH = 2;
const LEAVES = 1.62;

const WOOD = { ink: 0x2c1509, base: 0x9a5a2c, lit: 0xcb8748, shade: 0x693819 };
const IRON = { ink: 0x1b1d2a, base: 0x5d6680, lit: 0xa9b4cc };
const GOLD = {
  ink: 0x6a3606,
  deep: 0xb86a12,
  shade: 0xe09a22,
  base: 0xffc83c,
  lit: 0xfff0a8,
};
const VELVET = { base: 0x8e1e3c, lit: 0xc53a56 };

/** The chest's middle, its half width, the box's height. */
const CHEST = { x: -64, half: 31, box: 29 };
/** The heap's middle and size. */
const HEAP = { x: 64, half: 32, tall: 30 };

/** A doubloon, turning over as it flies: `flip` 0 on edge, 1 full face. */
function coin(g: G, s: Stage, p: Pt, r: number, flip: number, plain: boolean) {
  const q = s.at(p),
    w = r * s.u * mix(0.32, 1, flip),
    h = r * s.u,
    spot = (k: number, tone: number, dx = 0) =>
      g.fillStyle(tone).fillEllipse(q.x + dx, q.y, w * 2 * k, h * 2 * k, 14);
  spot(1.2, GOLD.ink);
  spot(1, GOLD.shade, w * 0.12);
  spot(0.9, GOLD.base);
  if (plain) return;
  spot(0.6, GOLD.shade);
  spot(0.5, GOLD.lit);
}
/** A coin lying in a heap: its face from above, its edge under it. */
function lying(g: G, s: Stage, p: Pt, r: number, plain: boolean) {
  const q = s.at(p),
    w = r * 2 * s.u,
    h = w * 0.46,
    edge = 1.7 * s.u;
  g.fillStyle(GOLD.ink).fillEllipse(q.x, q.y + edge * 0.5, w * 1.18, h * 1.5, 14);
  g.fillStyle(GOLD.deep).fillEllipse(q.x, q.y + edge, w, h, 14);
  g.fillStyle(GOLD.base).fillEllipse(q.x, q.y, w, h, 14);
  if (!plain) g.fillStyle(GOLD.lit).fillEllipse(q.x - w * 0.1, q.y - h * 0.08, w * 0.56, h * 0.5, 10);
}

/** The coins of a heap `half` wide and `tall`, from the back row forward. */
const heapOf = (n: number, half: number, tall: number, seed: number) =>
  Array.from({ length: n }, (_, i) => {
    const row = i / (n - 1),
      u = (hash(i + seed) * 2 - 1) * mix(0.2, 0.92, Math.sqrt(row));
    return {
      x: u * half,
      y: -tall * (1 - row) * Math.cos((u * Math.PI) / 2) ** 0.8 - 1 + 3 * row,
    };
  });
const HEAPED = heapOf(38, HEAP.half, HEAP.tall, 3);
const IN_CHEST = heapOf(16, CHEST.half - 5, 11, 40);

function chest(g: G, s: Stage, t: number, plain: boolean) {
  const up = easeOut(span(t, 0, 0.28)),
    down = (1 - up) * (CHEST.box + 34),
    open = pop(span(t, 0.28, 0.5)),
    pen = up < 1 ? aboveFloor(g, s.at({ x: 0, y: 2 }).y) : g,
    at = (u: number, y: number) =>
      s.at({ x: CHEST.x + u * CHEST.half, y: 2 - y + down }),
    line = 1.7 * s.u;
  contactShadow(g, s, { x: CHEST.x, y: 1, w: 62 * up }, up);
  // The lid: closed it caps the box; thrown back, its velvet inside shows.
  const top = CHEST.box,
    lid = mix(13, 34, Math.min(1.08, open)),
    dome = (k: number, foot: number) => [
      at(-1.02 * k, top + foot),
      at(-1.02 * k, top + lid * 0.62 * k),
      at(-0.74 * k, top + lid * 0.92 * k),
      at(0, top + lid * k),
      at(0.74 * k, top + lid * 0.92 * k),
      at(1.02 * k, top + lid * 0.62 * k),
      at(1.02 * k, top + foot),
    ];
  solidShape(pen, dome(1, -1), WOOD.base, WOOD.ink, line);
  if (open > 0.2) {
    pen.fillStyle(IRON.base).fillPoints(dome(0.97, 0), true);
    pen.fillStyle(WOOD.shade).fillPoints(dome(0.88, 0), true);
    pen.fillStyle(VELVET.base).fillPoints(dome(0.8, 0), true);
    if (!plain)
      pen
        .fillStyle(VELVET.lit)
        .fillPoints(
          [at(-0.7, top), at(-0.7, top + lid * 0.44), at(-0.44, top + lid * 0.66), at(-0.44, top)],
          true,
        );
  } else {
    pen.fillStyle(WOOD.lit).fillPoints([at(-0.96, top + 5), at(-0.72, top + 11), at(0.72, top + 11), at(0.96, top + 5)], true);
  }
  // The gold inside, its light on the velvet.
  if (open > 0.35) {
    const p = at(0, top + 6),
      lit = Math.min(1, open);
    for (const k of plain ? [1] : [1, 0.75, 0.5])
      pen
        .fillStyle(GOLD.lit, 0.2 * lit)
        .fillEllipse(p.x, p.y, 56 * k * s.u, 34 * k * s.u, 20);
    for (const [i, c] of IN_CHEST.entries())
      if (!plain || i % 2)
        lying(pen, s, { x: CHEST.x + c.x, y: 2 - top + c.y + 2 + down }, 5.4, plain);
  }
  // The box: planks, iron at the corners and its middle, a gold lock.
  const slab = (u0: number, u1: number, y0: number, y1: number) => [
    at(u0, y0),
    at(u0, y1),
    at(u1, y1),
    at(u1, y0),
  ];
  solidShape(pen, slab(-1, 1, 0, top), WOOD.base, WOOD.ink, line);
  pen.fillStyle(WOOD.lit).fillPoints(slab(-1, 1, top * 0.66, top - 1), true);
  pen.fillStyle(WOOD.shade).fillPoints(slab(-1, 1, 0, top * 0.3), true);
  if (!plain)
    for (const y of [0.31, 0.66])
      pen.lineStyle(1 * s.u, WOOD.ink, 0.8).strokePoints([at(-1, top * y), at(1, top * y)]);
  for (const [u0, u1] of [
    [-1.04, -0.78],
    [0.78, 1.04],
  ]) {
    solidShape(pen, slab(u0, u1, -0.5, top + 1), IRON.base, IRON.ink, 1.1 * s.u);
    pen.fillStyle(IRON.lit).fillPoints(slab(u0 + 0.03, u0 + 0.1, 1, top), true);
    if (!plain)
      for (const y of [4, top / 2, top - 4]) {
        const p = at((u0 + u1) / 2 + 0.03, y);
        disc(pen.fillStyle(IRON.ink), p.x, p.y, 1.5 * s.u);
      }
  }
  solidShape(pen, slab(-1.04, 1.04, top - 4, top + 1), IRON.base, IRON.ink, 1.1 * s.u);
  pen.fillStyle(IRON.lit).fillPoints(slab(-1.02, 1.02, top - 0.8, top + 0.6), true);
  solidShape(pen, slab(-0.2, 0.2, top - 15, top + 1), GOLD.base, GOLD.ink, 1.3 * s.u);
  pen.fillStyle(GOLD.lit).fillPoints(slab(-0.17, -0.08, top - 14, top), true);
  const hole = at(0.02, top - 7);
  disc(pen.fillStyle(GOLD.ink), hole.x, hole.y, 2 * s.u);
}

/** The way a doubloon flies: out of the chest, over the captain, down. */
const flight = (i: number): Pt[] => {
  const lift = mix(-8, 8, hash(i + 70)),
    end = HEAPED[Math.min(HEAPED.length - 1, i)];
  return [
    { x: CHEST.x + mix(-12, 14, hash(i)), y: -34 },
    { x: -44, y: -86 + lift },
    { x: 0, y: -103 + lift },
    { x: 44, y: -84 + lift },
    { x: HEAP.x + end.x, y: end.y },
  ];
};
const FLY = 0.5;
const leavesAt = (i: number, n: number) => 0.38 + (0.52 * i) / n;

function doubloons(g: G, s: Stage, t: number, plain: boolean) {
  const n = HEAPED.length,
    grown = smoothstep(0.92, 1.4, t);
  // The gold under the coins you can tell apart.
  if (grown > 0.02) {
    const mound = Array.from({ length: 13 }, (_, i) => {
      const u = (i / 12) * 2 - 1;
      return s.at({ x: HEAP.x + u * HEAP.half * 0.98, y: 1 - HEAP.tall * grown * 0.98 * Math.cos((u * Math.PI) / 2) ** 1.1 });
    });
    solidShape(g, mound, GOLD.shade, GOLD.ink, 1.2 * s.u);
  }
  // Those down, back row first; the front ones land last.
  for (let i = 0; i < n; i++)
    if (t >= leavesAt(i, n) + FLY && (!plain || i % 2 || i < 6))
      lying(g, s, { x: HEAP.x + HEAPED[i].x, y: HEAPED[i].y }, 6.2, plain);
  for (let i = 0; i < n; i++) {
    const k = span(t, leavesAt(i, n), leavesAt(i, n) + FLY);
    if (k <= 0 || k >= 1 || (plain && i % 2)) continue;
    coin(g, s, curveAt(flight(i), mix(easeOut(k), easeIn(k), k)), 5.6, Math.abs(Math.sin(k * 11 + i)), plain);
  }
}

export const TREASURE_CHEST: DrawnVictory = {
  length: LENGTH,
  still: 0.98,
  reach: { w: 206, h: 116, feet: 0.8 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      left = 1 - smoothstep(LEAVES, LENGTH, t),
      g = faded(under, left);
    const lit = span(t, 0.34, 0.6) * left,
      heaped = smoothstep(0.86, 1.4, t);
    softPool(under, s, { x: CHEST.x, y: 1, w: 104, flat }, GOLD.base, 0.5 * lit, plain ? 4 : 8);
    contactShadow(under, s, { x: HEAP.x, y: 1, w: 58 * heaped }, heaped * left);
    chest(g, s, t, plain);
    doubloons(g, s, t, plain);
    if (plain) return;
    // Glints on the gold.
    for (const [i, p] of [
      { x: HEAP.x - 9, y: -25 },
      { x: HEAP.x + 15, y: -11 },
      { x: CHEST.x + 8, y: -39 },
    ].entries()) {
      const k = Math.sin(Math.PI * span(t, 0.95 + i * 0.18, 1.4 + i * 0.18)),
        q = s.at(p);
      cutStar(g, q.x, q.y, 9 * k * s.u, { ink: GOLD.shade, lit: 0xffffff, shade: GOLD.lit }, k);
    }
  },
};
