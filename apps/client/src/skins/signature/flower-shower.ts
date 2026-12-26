import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  curveAt,
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { faded } from "./pens";
import type { DrawnVictory } from "./victory";

/**
 * Flower-shower (Garden's finale): whole blossoms twirl down like little
 * parasols on both sides of the winner and heap up round the feet; then a
 * breeze picks them up one after another and carries them off.
 *
 * Seconds: the first lands at 0.35, the air is full at 0.6, the last at
 * 1.35; the breeze takes them from 2.1, all gone by 2.95.
 */
const LENGTH = 3;
/** Drawn a little larger than it shows, to keep to an Epic's room. */
const SIZE = 0.87;

/** Petals, their shade, the ink round them, the heart. */
const BLOOMS = [
  { base: 0xff9cc4, ink: 0x8c2458, heart: 0xffd34d },
  { base: 0xfff4f7, ink: 0x9a4a73, heart: 0xffc02e },
  { base: 0xff6f91, ink: 0x7f1b41, heart: 0xffe48a },
  { base: 0xd9a4ff, ink: 0x5b2a86, heart: 0xfff0a6 },
].map((o) => ({
  ...o,
  shade: mixColour(o.base, o.ink, 0.28),
  lit: mixColour(o.base, 0xffffff, 0.6),
}));
type Bloom = (typeof BLOOMS)[number];
const LEAF = { ink: 0x1f5a35, base: 0x4fb866, lit: 0xa5e58c };

/**
 * One blossom: where it lands, how big, its colour, when it lets go and
 * lands. The heap is two banks, high at the outside of the feet.
 */
const FLOWERS = Array.from({ length: 26 }, (_, i) => {
  const way = i % 2 ? 1 : -1,
    row = i % 3,
    out = mix(40, 104, hash(i * 3 + 1)),
    // Higher toward the middle of its bank, and farther back in the heap.
    bank = Math.max(0, 1 - Math.abs(out - 68) / 44),
    lands = 0.34 + (i / 26) * 1.02;
  return {
    i,
    way,
    land: { x: way * out, y: [-3, 5, 13][row] - (2 - row) * 13 * bank },
    r: mix(11.5, 15.5, hash(i + 40)),
    tone: BLOOMS[(i * 3 + (i >> 2)) % 4],
    from: lands - mix(0.62, 0.8, hash(i + 9)),
    lands,
    leaves: 2.1 + 0.42 * hash(i + 21),
  };
}).sort((a, b) => a.land.y - b.land.y);
type Flower = (typeof FLOWERS)[number];

/** Where it is, how it is turned, how flat and how clearly it is seen. */
function placeOf(o: Flower, t: number) {
  const down = span(t, o.from, o.lands),
    away = span(t, o.leaves, o.leaves + 0.42),
    hang = 1 - down,
    // It lands with a small bounce.
    bounce = 5 * Math.sin(Math.PI * span(t, o.lands, o.lands + 0.18));
  return {
    x:
      // From out beside the name plate, in over its own bank.
      mix(
        o.land.x,
        o.way * (92 + 26 * hash(o.i + 60)),
        smoothstep(0.3, 0.72, hang),
      ) +
      o.way * 7 * Math.sin(down * 7 + o.i) * hang +
      70 * away ** 1.6 * (o.way < 0 ? 0.9 : 0.38),
    y: o.land.y - 142 * hang ** 1.15 - bounce - 46 * away ** 1.3,
    turn: hash(o.i) * TAU + 3.4 * hang * o.way + 3 * away,
    // From above a little when lying, tipping as it falls.
    flat: mix(
      0.62,
      0.62 + 0.3 * Math.sin(down * 9 + o.i),
      Math.min(1, hang * 3 + away),
    ),
    size: smoothstep(0, 0.16, down),
    // The breeze takes it whole: it fades on its way, it never shrinks.
    shown: 1 - smoothstep(0.3, 1, away),
  };
}

function blossom(under: G, s: Stage, o: Flower, t: number, plain: boolean) {
  const w = placeOf(o, t);
  if (w.size <= 0.04 || w.shown <= 0) return;
  const g = faded(under, w.shown);
  const at = (a: number, r: number): Pt =>
      s.at({
        x: w.x + Math.cos(a) * r * o.r * w.size,
        y: w.y + Math.sin(a) * r * o.r * w.size * w.flat,
      }),
    { base, ink, shade, lit, heart }: Bloom = o.tone,
    n = plain ? 15 : 30,
    // Five round petals, each with a nick at its tip.
    edge = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * TAU,
        v = Math.abs(Math.sin(a * 2.5));
      return at(a + w.turn, 0.46 + 0.6 * v ** 0.62 - 0.1 * v ** 14);
    });
  solidShape(g, edge, base, ink, 1.5 * s.u);
  for (let i = 0; i < 5; i++) {
    const a = w.turn + ((i + 0.5) / 5) * TAU,
      // Light comes from the upper left.
      facing = Math.cos(a + 2.4);
    if (plain && Math.abs(facing) < 0.5) continue;
    g.fillStyle(facing > 0 ? lit : shade, 0.9).fillPoints(
      [
        at(a - 0.3, 0.45),
        at(a - 0.26, 0.86),
        at(a + 0.12, 0.9),
        at(a + 0.1, 0.4),
      ],
      true,
    );
  }
  const c = at(0, 0);
  g.fillStyle(ink);
  disc(g, c.x, c.y, 4.6 * w.size * s.u);
  g.fillStyle(heart);
  disc(g, c.x, c.y - 0.4 * s.u, 3.5 * w.size * s.u);
}

/** Leaves pushed out under the banks; they fade where they lie. */
function leaves(under: G, s: Stage, t: number, plain: boolean) {
  const shown = 1 - smoothstep(2.35, 2.75, t);
  if (shown <= 0) return;
  const g = faded(under, shown);
  for (let i = 0; i < 10; i++) {
    const way = i % 2 ? 1 : -1,
      out = 30 + 16 * (i >> 1),
      k = easeOut(span(t, 0.4 + 0.07 * i, 0.65 + 0.07 * i));
    if (k <= 0.03) continue;
    const a =
        way > 0 ? mix(-0.5, 0.55, hash(i)) : Math.PI - mix(-0.5, 0.55, hash(i)),
      l = 21 * k,
      line = [0, 0.5, 1].map((q) => ({
        x: way * out + Math.cos(a) * l * q,
        y: 8 + Math.sin(a) * l * q * 0.7 - 3 * Math.sin(Math.PI * q),
      }));
    solidShape(
      g,
      limb(
        line,
        (q) => 5 * k * Math.sin(Math.PI * Math.min(1, 0.1 + 0.9 * q)),
        plain ? 5 : 8,
      ).map(s.at),
      LEAF.base,
      LEAF.ink,
      1.4 * s.u,
    );
    if (!plain)
      g.lineStyle(1.2 * s.u, LEAF.lit).strokePoints([
        s.at(curveAt(line, 0.1)),
        s.at(curveAt(line, 0.85)),
      ]);
  }
}

export const FLOWER_SHOWER: DrawnVictory = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 242, h: 169, feet: 0.716 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      heap = smoothstep(0.35, 1.2, t) * (1 - smoothstep(2.2, 2.8, t));
    for (const way of [-1, 1])
      softPool(
        under,
        s,
        { x: way * 64, y: 11, w: 104, flat: flat * 0.9 },
        0x3a1838,
        0.62 * heap,
        plain ? 4 : 7,
      );
    leaves(under, s, t, plain);
    const landed = FLOWERS.filter((o) => t >= o.lands && t < o.leaves),
      flying = FLOWERS.filter((o) => t < o.lands || t >= o.leaves);
    for (const o of plain ? landed.filter((o) => o.i % 4) : landed)
      blossom(under, s, o, t, plain);
    for (const o of plain ? flying.filter((o) => o.i % 4) : flying)
      blossom(under, s, o, t, plain);
  },
};
