import { lerpColor } from "../fx-timing";
import {
  drawsTriangles,
  glow,
  type Corner,
  HALVES,
  line,
  nearness,
  passing,
  shape,
  SHADE,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { bead, corners } from "./round";
import { still } from "./still-part";

/**
 * Ember Festival, direction B: a festival grill, a low ring of brick with a
 * bed of glowing coals under iron bars, marshmallows and corn toasting on
 * sticks round it.
 */
const BRICK = {
    ink: 0x3a1b1c,
    mortar: 0x6d3a34,
    tones: [0xb8593c, 0xcb6d47, 0xa94c37, 0xd67f52],
    lit: 0xf0a673,
    plain: 0xcf7550,
  },
  IRON = { ink: 0x1b1822, shade: 0x35313f, base: 0x57525f, lit: 0x9a94a2 },
  COAL = { bed: 0xffb52e, hot: 0xffdc6a, dark: 0x4a2a2a, lit: 0xff9226 },
  STICK = { ink: 0x4a2a14, base: 0xb5793f },
  MALLOW = { ink: 0x7a4a2c, base: 0xfff6e6, toast: 0xe9ab62, shade: 0xe8cfb4 },
  CORN = {
    ink: 0x7a4a0c,
    base: 0xffcb35,
    lit: 0xffea8c,
    char: 0xa8641a,
    husk: 0x6fae3d,
  };

const deg = (d: number) => (d / 180) * Math.PI;
/** The wall's outer and inner face, how high it stands, and the coals'. */
const OUT = 60,
  IN = 40,
  HIGH = 9,
  BED = 11;
const hash = (n: number) => Math.abs(Math.sin(n * 91.7 + 3.1) * 4711.3) % 1;

/** How high the coals are heaped, `r` out. */
const TOP = 51,
  heap = (r: number) => HIGH + (BED + 1 - HIGH) * (1 - Math.abs(r - TOP) / 10);

const shades = still((g, s) => {
  const ring = (r: number) =>
    line(
      (a) => {
        const p = spot(s, a, r);
        return { x: p.x + 2.4, y: p.y + 2 };
      },
      0,
      TAU,
      corners(g, 14),
    );
  strip(g, ring(OUT + 2.5), ring(IN - 3), SHADE, 0.34);
});

/** One half of the wall and what lies in it. */
function wall(g: G, s: AuraStage, half: (typeof HALVES)[number]) {
  const few = drawsTriangles(g),
    N = few ? 9 : 16,
    arc = (r: number, h: number, by = 0) =>
      line(
        (a) => {
          const p = spot(s, a, r, h);
          return { x: p.x + Math.cos(a) * by, y: p.y + Math.sin(a) * by };
        },
        half.from,
        half.to,
        N,
      ),
    band = (
      [r0, h0]: readonly [number, number],
      [r1, h1]: readonly [number, number],
      color: number,
    ) => strip(g, arc(r0, h0), arc(r1, h1), color);
  // The face it shows: outside in front, inside behind.
  const face = half.near ? OUT : IN,
    courses = 2,
    tall = (HIGH - 1.6) / courses,
    BRICKS = few ? 9 : 11;
  if (half.near) strip(g, arc(OUT, 0, 1.5), arc(OUT, 0.6), BRICK.ink);
  else {
    strip(g, arc(OUT, HIGH, 1.6), arc(OUT - 2, HIGH), IRON.ink);
    strip(g, arc(IN, 0, -1.2), arc(IN, 0.6), BRICK.ink);
  }
  band([face, 0.4], [face, HIGH], few ? BRICK.plain : BRICK.mortar);
  if (few) {
    // A match shows the joints, not each brick.
    const joint = (a: number, h0: number, h1: number) =>
      bar(
        g,
        spot(s, a, face, h0),
        spot(s, a, face, h1),
        [0.5, 0.5],
        BRICK.mortar,
      );
    if (half.near) {
      band([OUT, tall + 0.2], [OUT, tall + 1], BRICK.mortar);
      for (let i = 1; i < 9; i++) {
        joint((i / 9) * Math.PI, tall + 0.6, HIGH);
        joint(((i - 0.5) / 9) * Math.PI, 0.6, tall + 0.6);
      }
    }
  }
  for (let c = few ? courses : 0; c < courses; c++)
    for (let i = -1; i < BRICKS; i++) {
      const w = Math.PI / BRICKS,
        from = Math.max(
          half.near ? 0 : Math.PI,
          (half.near ? 0 : Math.PI) + (i + (c % 2 ? 0.5 : 0)) * w + 0.022,
        ),
        to = Math.min(
          half.near ? Math.PI : TAU,
          (half.near ? 0 : Math.PI) + (i + 1 + (c % 2 ? 0.5 : 0)) * w - 0.022,
        );
      if (to - from < 0.05) continue;
      const h0 = 0.7 + c * tall,
        h1 = h0 + tall - 0.8,
        mid = (from + to) / 2,
        // Light from the left; the inside is lit by the coals.
        light = half.near ? 0.5 - 0.5 * Math.cos(mid) : 0.75,
        tone =
          BRICK.tones[
            Math.floor(hash(i * 3 + c * 17 + (half.near ? 0 : 50)) * 4)
          ],
        paint = lerpColor(
          lerpColor(tone, BRICK.mortar, 0.45),
          half.near ? BRICK.lit : 0xffa545,
          light * (half.near ? 0.4 : 0.55) + 0.12,
        ),
        at = (h: number) =>
          line((a) => spot(s, a, face, h), from, to, few ? 1 : 2);
      strip(g, at(h1), at(h0), paint);
      if (c === courses - 1 && half.near && !few)
        strip(g, at(h1), at(h1 - 0.9), lerpColor(paint, 0xffd9ae, 0.45));
    }
  // The bed of coals, then the lumps on it.
  // Heaped: it rises from both hoops to its middle.
  band([OUT - 0.5, HIGH - 0.5], [TOP, BED + 1], 0xffa22a);
  band([TOP, BED + 1], [IN + 0.5, HIGH - 0.5], COAL.bed);
  const M = few ? 13 : 52;
  const lumps = Array.from({ length: M }, (_, i) => ({
    a: half.from + ((i + 0.2 + 0.6 * hash(i + 7)) / M) * Math.PI * 1.03,
    r: IN + 4 + ((i * 2) % 3) * 5.4 + hash(i + 31) * 1.4,
    size: (few ? 3.2 : 3) + 1.3 * hash(i + 12),
    i,
  })).sort((p, q) => nearness(p.a) * p.r - nearness(q.a) * q.r);
  for (const { a, r, size, i } of lumps) {
    const p = spot(s, a, r, heap(r) + 0.4),
      n = few ? 5 : 6,
      rock = (k: number, dy: number, color: number) =>
        shape(
          g,
          Array.from({ length: n }, (_, c) => {
            const b = (c / n) * TAU + i,
              far = size * k * (0.86 + 0.22 * hash(i * 7 + c));
            return {
              x: p.x + Math.cos(b) * far,
              y: p.y + dy + Math.sin(b) * far * 0.66,
            };
          }),
          color,
        );
    // Hot underneath, ash gray on top.
    if (!few) rock(1.2, 0.7, COAL.lit);
    rock(few ? 0.94 : 0.8, -0.1, COAL.dark);
    if (!few) rock(0.5, -0.6, i % 2 ? 0x7c4a40 : 0x5d3a3c);
  }
  // Iron bars across it.
  const BARS = few ? 3 : 7;
  for (let i = 0; i < BARS; i++) {
    const a = half.from + ((i + 0.5) / BARS) * Math.PI * 1.02,
      p = spot(s, a, OUT - 1.4, HIGH + 4),
      q = spot(s, a, IN + 2.4, HIGH + 4);
    bar(g, p, q, [1.25, 1.25], IRON.ink);
    if (!few) bar(g, p, q, [0.55, 0.55], IRON.base);
  }
  // The two iron hoops it is bound with.
  for (const r of half.near ? [IN, OUT] : [OUT, IN]) {
    const wide = 1.3,
      [r0, r1] = r === OUT ? [OUT - wide, OUT + 0.6] : [IN - 0.6, IN + wide];
    strip(g, arc(r1, HIGH, 0.8), arc(r0, HIGH, -0.5), IRON.ink);
    band([r1, HIGH + 0.2], [r0, HIGH + 0.2], IRON.base);
    if (!few || r === OUT)
      band(
        half.near ? [r0 + 0.9, HIGH + 0.2] : [r1, HIGH + 0.2],
        half.near ? [r0, HIGH + 0.2] : [r1 - 0.9, HIGH + 0.2],
        IRON.lit,
      );
  }
  if (half.near)
    strip(g, arc(OUT + 0.6, HIGH), arc(OUT + 0.6, HIGH - 1.8), IRON.shade);
}
const [far, near] = HALVES.map((half) => still((g, s) => wall(g, s, half)));

/** What toasts on it: where its stick stands on the wall, how it leans in
 *  over the coals (`to` the side, `up`), and what is on its end. */
interface Skewer {
  a: number;
  to: number;
  up: number;
  what: "mallow" | "corn";
}
const SKEWERS: Skewer[] = [
  { a: deg(226), to: 9, up: 13, what: "mallow" },
  { a: deg(314), to: -9, up: 13, what: "corn" },
  { a: deg(190), to: 9, up: 14, what: "corn" },
  { a: deg(350), to: -9, up: 14, what: "mallow" },
  { a: deg(152), to: 9, up: 9, what: "mallow" },
  { a: deg(28), to: -10, up: 9, what: "corn" },
];

function mallow(g: G, p: Pt, way: Pt, brown: number) {
  // Two on the stick, toasted at the end nearest the coals.
  const side = { x: -way.y, y: way.x },
    at = (u: number, v: number): Pt => ({
      x: p.x + way.x * u + side.x * v,
      y: p.y + way.y * u + side.y * v,
    }),
    few = drawsTriangles(g),
    puff = (from: number, to: number, w: number, color: number) =>
      shape(
        g,
        few
          ? [at(from, -w), at(to, -w), at(to, w), at(from, w)]
          : [
              at(from, -w * 0.72),
              at(from + 0.9, -w),
              at(to - 0.9, -w),
              at(to, -w * 0.72),
              at(to, w * 0.72),
              at(to - 0.9, w),
              at(from + 0.9, w),
              at(from, w * 0.72),
            ],
        color,
      );
  if (few) puff(-10.6, 7.6, 5.8, MALLOW.ink);
  else
    for (const from of [-9.4, -1.2])
      puff(from - 1.2, from + 8.8, 5.8, MALLOW.ink);
  for (const from of [-9.4, -1.2]) {
    puff(
      from,
      from + 7.6,
      4.6,
      lerpColor(MALLOW.base, MALLOW.toast, brown * 0.55),
    );
    const under = way.x < 0 ? 1 : -1;
    // Its browned side is the one over the coals.
    strip(
      g,
      [at(from + 0.8, -4.6 * under), at(from + 6.8, -4.6 * under)],
      [at(from + 0.8, -2 * under), at(from + 6.8, -2 * under)],
      lerpColor(MALLOW.toast, 0xa8622c, brown * 0.6),
    );
  }
}
/** A cob's outline: along the stick, and to a side. */
const COB: Corner[] = [
    [-9, -3.4],
    [-5, -4.4],
    [3, -4.1],
    [8, -2.6],
    [10, 0],
    [8, 2.6],
    [3, 4.1],
    [-5, 4.4],
    [-9, 3.4],
  ],
  FEW_COB = [COB[1], COB[2], COB[4], COB[6], COB[7]];
function corn(g: G, p: Pt, way: Pt) {
  const side = { x: -way.y, y: way.x },
    at = (u: number, v: number): Pt => ({
      x: p.x + way.x * u + side.x * v,
      y: p.y + way.y * u + side.y * v,
    }),
    few = drawsTriangles(g),
    cob = (grow: number, color: number) =>
      shape(
        g,
        (few ? FEW_COB : COB).map(([u, v]) =>
          at(u + Math.sign(u) * grow, v + Math.sign(v) * grow),
        ),
        color,
      ),
    husk = (v: number, grow: number, color: number) =>
      shape(
        g,
        [
          at(-11 - grow, v * 1),
          at(-7, v * (4.6 + grow)),
          at(-1 + grow, v * (6.6 + grow)),
          at(-6, v * 0.5),
        ],
        color,
      );
  cob(1.3, CORN.ink);
  for (const v of [-1, 1]) husk(v, 1.2, 0x2f5a20);
  cob(0, CORN.base);
  // Rows of kernels, some charred.
  if (few)
    for (const v of [-1.9, 1.3])
      strip(
        g,
        [at(-5, v - 0.9), at(6, v - 0.9)],
        [at(-5, v + 0.9), at(6, v + 0.9)],
        CORN.lit,
      );
  for (let row = few ? 2 : -1; row <= 1; row++)
    for (let i = 0; i < 6; i++) {
      const char = hash(i * 5 + row * 13 + 2) > 0.72;
      bead(
        g,
        at(-5.6 + i * 2.5 + (row ? 1.2 : 0), row * 2.5),
        1.15,
        char ? CORN.char : CORN.lit,
        { few: 5 },
      );
    }
  for (const v of [-1, 1]) husk(v, 0, CORN.husk);
}
function skewer(s: AuraStage, { a, to, up, what }: Skewer, i: number) {
  const g = nearness(a) > 0 ? s.front : s.back,
    foot = spot(s, a, OUT + 3, HIGH - 5),
    lean = 0.7 * swing(s, 3400, i * 0.29),
    tip = { x: foot.x + to * 1.55 + lean, y: foot.y - up * 1.3 },
    long = Math.hypot(tip.x - foot.x, tip.y - foot.y),
    way = { x: (tip.x - foot.x) / long, y: (tip.y - foot.y) / long },
    hold = { x: foot.x + way.x * long * 0.72, y: foot.y + way.y * long * 0.72 },
    brown = 0.5 + 0.5 * swing(s, 9000, i * 0.17);
  bar(g, foot, tip, [1.9, 1.9], STICK.ink, 1.2);
  bar(g, foot, tip, [0.9, 0.9], STICK.base, 0.4);
  if (what === "corn") corn(g, hold, way);
  else mallow(g, hold, way, brown);
}

export function drawEmberDraftB(s: AuraStage) {
  shades(s.back, s);
  far(s.back, s);
  near(s.front, s);
  // The heat wanders through the coals.
  const turns = turnAt(s) / TAU,
    CELLS = drawsTriangles(s.back) ? 24 : 40;
  for (let i = 0; i < CELLS; i++) {
    const a = ((i + 0.5) / CELLS) * TAU,
      at = a / TAU - turns,
      k =
        passing(at, 0.17) +
        passing(at - 1 / 3, 0.16) +
        passing(at - 2 / 3, 0.16);
    if (k < 0.02) continue;
    const g = nearness(a) > 0 ? s.front : s.back,
      ring = (r: number) =>
        line(
          (b) => spot(s, b, r, heap(r) + 0.6),
          a - Math.PI / CELLS,
          a + Math.PI / CELLS,
          1,
        );
    strip(g, ring(OUT - 1.5), ring(TOP), COAL.hot, 0.6 * k);
    strip(g, ring(TOP), ring(IN + 1.5), COAL.hot, 0.6 * k);
  }
  SKEWERS.forEach((one, i) => skewer(s, one, i));
  // Small flames lick up between the coals, never tall in front.
  for (const [i, d] of [208, 242, 300, 334, 8, 58, 90, 122, 172].entries()) {
    const a = deg(d),
      g = nearness(a) > 0 ? s.front : s.back,
      p = spot(s, a, 51.5, BED),
      tall = (nearness(a) > 0 ? 5 : 8) * (1 + 0.16 * swing(s, 900, i * 0.37)),
      lean = 1.2 * swing(s, 1500, i * 0.23),
      lick = (k: number, color: number) =>
        shape(
          g,
          [
            { x: p.x - 2.6 * k, y: p.y },
            { x: p.x - 2 * k, y: p.y - tall * 0.4 * k },
            { x: p.x + lean, y: p.y - tall * k },
            { x: p.x + 2 * k, y: p.y - tall * 0.4 * k },
            { x: p.x + 2.6 * k, y: p.y },
          ],
          color,
        );
    lick(1.25, 0xd9781c);
    lick(0.8, 0xffe07a);
  }
  if (!s.lavish) return;
  for (const [i, d] of [205, 268, 335, 20, 160].entries()) {
    // A spark rises from the coals, and is gone.
    const k = (((s.t / 2600 + i * 0.37) % 1) + 1) % 1,
      p = spot(s, deg(d), 52, BED + k * 15),
      g = nearness(deg(d)) > 0 ? s.front : s.back;
    bead(
      g,
      { x: p.x + 2 * Math.sin(k * 5 + i), y: p.y },
      1.25 * Math.sin(k * Math.PI),
      COAL.hot,
      { few: 5 },
    );
  }
  glow(s.back, spot(s, -Math.PI / 2, 52, BED + 3), 26, COAL.bed, 0.25, 0.5);
}
