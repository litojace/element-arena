import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { aboveFloor, faded } from "../signature/pens";
import {
  billow,
  cutStar,
  solidShape,
  stageAt,
  type G,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Sun Dynasty's victory: a pyramid with a cap of gold heaves up out of the
 * sand behind the winner between two obelisks, and the sun strikes the cap.
 *
 * Seconds: up by 0.55, the cap flashes at 0.7 and gold runs down its edges to
 * 1.1; it fades from 1.6.
 */
const LENGTH = 2;
const STONE = { ink: 0x5a3418, lit: 0xf6d490, base: 0xe2b268, shade: 0xb27a3e };
const GOLD = { ink: 0x6a3606, lit: 0xfff0a4, base: 0xf5b92e, shade: 0xc77c16 };
const HALF = 74,
  TALL = 112;

function pyramid(g: G, s: Stage, dy: number, run: number, plain: boolean) {
  const at = (x: number, y: number) => s.at({ x, y: y + dy }),
    // Its near edge comes down left of the middle: two faces show.
    edge = (v: number) => -16 * (1 - v / TALL),
    half = (v: number) => HALF * (1 - v / TALL),
    face = (v0: number, v1: number, way: number) => [
      at(edge(v0), -v0),
      at(way * half(v0), -v0),
      at(way * half(v1), -v1),
      at(edge(v1), -v1),
    ];
  solidShape(
    g,
    [at(-HALF, 0), at(0, -TALL), at(HALF, 0)],
    STONE.base,
    STONE.ink,
    1.8 * s.u,
  );
  const courses = plain ? 6 : 10;
  for (let i = 0; i < courses; i++) {
    const v0 = (i / courses) * 88,
      v1 = ((i + 1) / courses) * 88;
    g.fillStyle(i % 2 ? STONE.lit : 0xeec27a).fillPoints(
      face(v0, v1, -1),
      true,
    );
    g.fillStyle(i % 2 ? STONE.shade : 0xa46c34).fillPoints(
      face(v0, v1, 1),
      true,
    );
    g.lineStyle(0.9 * s.u, STONE.ink, 0.55).strokePoints([
      at(-half(v0), -v0),
      at(edge(v0), -v0),
      at(half(v0), -v0),
    ]);
    if (plain) continue;
    // The joints between its blocks.
    for (let j = 1; j < 6; j++) {
      const u = (j + (i % 2) * 0.5) / 6;
      for (const way of [-1, 1])
        g.strokePoints([
          at(mix(edge(v0), way * half(v0), u), -v0),
          at(mix(edge(v1), way * half(v1), u), -v1),
        ]);
    }
  }
  g.fillStyle(GOLD.lit).fillPoints(face(88, TALL, -1), true);
  g.fillStyle(GOLD.shade).fillPoints(face(88, TALL, 1), true);
  g.lineStyle(1.5 * s.u, GOLD.ink).strokePoints([
    at(-half(88), -88),
    at(edge(88), -88),
    at(half(88), -88),
  ]);
  // Sunlight runs down the three edges.
  if (run > 0) {
    const v = mix(TALL, 0, run);
    for (const [w, c, a] of [
      [5, GOLD.base, 0.5],
      [2, 0xfffbe0, 1],
    ]) {
      g.lineStyle(w * s.u, c, a);
      g.strokePoints([at(0, -TALL), at(-half(v), -v)]);
      g.strokePoints([at(0, -TALL), at(edge(v), -v)]);
      g.strokePoints([at(0, -TALL), at(half(v), -v)]);
    }
  }
}
function obelisk(
  g: G,
  s: Stage,
  x: number,
  tall: number,
  dy: number,
  run: number,
  plain: boolean,
) {
  const at = (dx: number, y: number) => s.at({ x: x + dx, y: y + dy }),
    top = -tall + 11;
  solidShape(
    g,
    [at(-7.5, 2), at(-5, top), at(0, -tall), at(5, top), at(7.5, 2)],
    STONE.base,
    STONE.ink,
    1.6 * s.u,
  );
  g.fillStyle(STONE.lit).fillPoints(
    [at(-7.5, 2), at(-5, top), at(-1, top), at(-1.4, 2)],
    true,
  );
  g.fillStyle(STONE.shade).fillPoints(
    [at(-1.4, 2), at(-1, top), at(5, top), at(7.5, 2)],
    true,
  );
  g.fillStyle(GOLD.lit).fillPoints(
    [at(-5, top), at(0, -tall), at(-1, top)],
    true,
  );
  g.fillStyle(GOLD.shade).fillPoints(
    [at(-1, top), at(0, -tall), at(5, top)],
    true,
  );
  // Signs cut in it fill with light from the top down.
  const signs = plain ? 3 : 6;
  for (let i = 0; i < signs; i++) {
    const y = top + 8 + (i * (tall - 22)) / signs,
      lit = smoothstep(i / signs, (i + 1) / signs, run);
    g.lineStyle(1.7 * s.u, STONE.ink, 0.8);
    const sign = [
      [at(0.6, y), at(4, y), at(4, y + 4), at(0.6, y + 4)],
      [at(2.4, y - 1), at(2.4, y + 5), at(4.4, y + 3)],
      [
        at(0.6, y + 2),
        at(2.4, y),
        at(4.2, y + 2),
        at(2.4, y + 4),
        at(0.6, y + 2),
      ],
    ][i % 3];
    g.strokePoints(sign);
    if (lit > 0) g.lineStyle(1.3 * s.u, GOLD.lit, lit).strokePoints(sign);
  }
}
/** The sand it heaves up along its foot. */
function sand(g: G, s: Stage, t: number) {
  const up = easeOut(span(t, 0, 0.3));
  for (let i = 0; i < 9; i++) {
    const u = (i / 8) * 2 - 1,
      c = s.at({ x: u * 82, y: 1 }),
      puff = billow(13 * up * s.u, (6.5 + 3 * hash(i)) * up * s.u, i * 0.7, {
        n: 20,
        puffs: 2,
        rough: 0.05,
      });
    solidShape(
      g,
      puff.map((p) => ({ x: c.x + p.x, y: c.y + p.y * (p.y > 0 ? 0.5 : 1) })),
      i % 2 ? 0xe9c07c : 0xdcae66,
      STONE.ink,
      1.1 * s.u,
    );
  }
}
/** Grains pour off as it comes up. */
function grains(g: G, s: Stage, t: number) {
  for (let i = 0; i < 18; i++) {
    const k = span(t, 0.06 + 0.3 * hash(i), 0.55 + 0.35 * hash(i));
    if (k <= 0 || k >= 1) continue;
    const u = hash(i + 7) * 2 - 1,
      p = s.at({
        x: u * 70 + u * 16 * k,
        y: -mix(70 * (1 - Math.abs(u)), 0, k * k),
      });
    g.fillStyle(0xffe2a0, Math.min(1, (1 - k) * 3)).fillEllipse(
      p.x,
      p.y,
      3 * s.u,
      3.6 * s.u,
      8,
    );
  }
}

export const GOLD_PYRAMID: DrawnVictory = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 196, h: 116, feet: 8 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc),
      all = faded(under, 1 - smoothstep(1.6, LENGTH, t)),
      g = aboveFloor(all, s.at({ x: 0, y: 0 }).y),
      sink = (from: number, a: number, b: number) =>
        from * (1 - easeOut(span(t, a, b))),
      run = easeOut(span(t, 0.72, 1.1));
    pyramid(g, s, sink(116, 0, 0.55), run, plain);
    for (const way of [-1, 1])
      obelisk(g, s, way * 80, 86, sink(90, 0.15, 0.6), run, plain);
    sand(all, s, t);
    if (!plain) grains(all, s, t);
    const wink = Math.sin(Math.PI * span(t, 0.62, 1.05)),
      c = s.at({ x: 0, y: -100 });
    if (wink > 0)
      cutStar(
        all,
        c.x,
        c.y,
        15 * wink * s.u,
        { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.lit },
        wink,
      );
  },
};
