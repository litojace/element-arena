import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  billow,
  contactShadow,
  curveAt,
  cutStar,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import { aboveFloor, faded } from "./pens";

/**
 * Firecracker: a bent bamboo pole at each side of the fighter with a string
 * of red crackers hanging from it. Lit at the bottom, the fire climbs, each
 * cracker popping in turn; the paper flies and comes to lie on the floor.
 *
 * Seconds: poles up at 0.25, the fire climbs 0.4–1.45 (the right string a
 * beat behind), paper lies still by 2.35, poles and paper gone by 2.46.
 */
const LENGTH = 2.5;

const BAMBOO = {
  ink: 0x32401a,
  base: 0x9dbb4c,
  lit: 0xdcea9a,
  shade: 0x64822f,
};
const PAPER = { ink: 0x5c0d1d, base: 0xe3283f, lit: 0xff8076, shade: 0xa5152f };
const GOLD = { ink: 0x8a4208, base: 0xffc02e, lit: 0xfff3b8 };
/** Pairs of crackers on a string. */
const PAIRS = 8;

interface Pole {
  way: -1 | 1;
  /** When its fire starts. */
  lit: number;
}
const POLES: Pole[] = [
  { way: -1, lit: 0.4 },
  { way: 1, lit: 0.52 },
];
const CLIMB = 0.93;
/** When pair `i` (0 at the bottom) pops. */
const popsAt = (o: Pole, i: number) => o.lit + (CLIMB * i) / PAIRS;

/** How far out of the floor the poles stand, up with a spring. */
const upAt = (t: number) => {
  const k = span(t, 0, 0.25);
  return (
    (easeOut(k) + 0.08 * Math.sin(k * Math.PI * 2) * (1 - k)) *
    (1 - easeIn(span(t, 2.05, 2.45)))
  );
};
const FOOT = 108;
/** How far under the floor a pole waits; it goes on that little below it. */
const DEEP = 124,
  ROOT = 14;
/** The pole's line: straight up, then bent over inward by its load. */
const poleLine = (o: Pole, up: number, load: number): Pt[] =>
  [
    { x: FOOT, y: 3 + ROOT },
    { x: FOOT + 3, y: -44 },
    { x: FOOT - 1, y: -88 },
    { x: FOOT - 12, y: -112 + 3 * load },
    { x: FOOT - 28, y: -116 + 8 * load },
  ].map((p) => ({ x: o.way * p.x, y: p.y + (1 - up) * DEEP }));

function pole(g: G, s: Stage, line: Pt[], plain: boolean) {
  const pts = line.map(s.at),
    half = (k: number) => mix(3.4, 1.9, k) * s.u;
  solidShape(
    g,
    limb(pts, half, plain ? 9 : 16),
    BAMBOO.base,
    BAMBOO.ink,
    1.6 * s.u,
  );
  g.fillStyle(BAMBOO.lit).fillPoints(
    limb(
      line.map((p) => s.at({ x: p.x - 1.1, y: p.y })),
      (k) => half(k) * 0.32,
      plain ? 9 : 16,
    ),
    true,
  );
  // Its joints.
  for (const k of [0.16, 0.36, 0.56, 0.76]) {
    const p = curveAt(line, k),
      q = curveAt(line, k + 0.02),
      l = Math.hypot(q.x - p.x, q.y - p.y) || 1,
      n = { x: ((q.y - p.y) / l) * 4.4, y: (-(q.x - p.x) / l) * 4.4 };
    g.lineStyle(3 * s.u, BAMBOO.ink).strokePoints([
      s.at({ x: p.x - n.x, y: p.y - n.y }),
      s.at({ x: p.x + n.x, y: p.y + n.y }),
    ]);
    g.lineStyle(1.2 * s.u, BAMBOO.shade).strokePoints([
      s.at({ x: p.x - n.x * 0.75, y: p.y - n.y * 0.75 }),
      s.at({ x: p.x + n.x * 0.75, y: p.y + n.y * 0.75 }),
    ]);
  }
}

/** Where pair `i` (0 at the bottom) hangs, swinging a little. */
function hangAt(o: Pole, tip: Pt, i: number, t: number): Pt {
  const down = ((PAIRS - i) / PAIRS) * 88 + 3;
  return {
    x: tip.x + Math.sin(t * 5 + o.way) * 0.045 * down,
    y: tip.y + down,
  };
}

function cracker(g: G, s: Stage, at: Pt, way: number, plain: boolean) {
  const lean = way * 0.72,
    c = Math.cos(lean),
    n = Math.sin(lean),
    p = (u: number, v: number) =>
      s.at({ x: at.x + u * c - v * n, y: at.y + u * n + v * c }),
    box = (u0: number, u1: number, v0: number, v1: number) => [
      p(u0, v0),
      p(u1, v0),
      p(u1, v1),
      p(u0, v1),
    ];
  solidShape(g, box(-3.5, 3.5, 0, 14), PAPER.base, PAPER.ink, 1.3 * s.u);
  if (!plain) {
    g.fillStyle(PAPER.lit).fillPoints(box(-2.8, -1.2, 0.6, 13.4), true);
    g.fillStyle(PAPER.shade).fillPoints(box(1.6, 3.5, 0, 14), true);
  }
  for (const v of [1.4, 10.6])
    g.fillStyle(GOLD.base).fillPoints(box(-3.5, 3.5, v, v + 2), true);
}

function cord(g: G, s: Stage, o: Pole, tip: Pt, t: number, plain: boolean) {
  // What is left of it hangs down to the fire.
  const burnt = span(t, o.lit, o.lit + CLIMB) * PAIRS,
    left = Array.from({ length: PAIRS }, (_, i) => i).filter(
      (i) => t < popsAt(o, i),
    ),
    line = [...left.map((i) => hangAt(o, tip, i, t)), tip];
  if (line.length > 1) {
    g.lineStyle(3 * s.u, PAPER.ink).strokePoints(line.map(s.at));
    g.lineStyle(1.3 * s.u, GOLD.base).strokePoints(line.map(s.at));
  }
  for (const i of left) {
    const p = hangAt(o, tip, i, t);
    for (const way of [-1, 1]) cracker(g, s, p, way, plain);
  }
  // The fuse, spitting at the lowest one left.
  if (burnt > 0 && burnt < PAIRS && left.length) {
    const p = s.at(hangAt(o, tip, burnt, t));
    cutStar(
      g,
      p.x,
      p.y + 6 * s.u,
      (9 + 2.5 * Math.sin(t * 34)) * s.u,
      { ink: GOLD.base, lit: 0xffffff, shade: GOLD.lit },
      0.95,
      t * 4,
    );
  }
}

/** One pop: a ragged flash, a puff, and four scraps of paper. */
function pops(g: G, s: Stage, o: Pole, tip: Pt, t: number, plain: boolean) {
  for (let i = 0; i < PAIRS; i++) {
    const from = popsAt(o, i),
      k = span(t, from - 0.03, from + 0.26);
    if (k <= 0 || k >= 1) continue;
    const c = hangAt(o, tip, i, from),
      at = { x: c.x + o.way * (i % 2 ? 7 : -5), y: c.y + 9 },
      // It swells and thins, never a hard blink.
      a = Math.sin(Math.PI * Math.min(1, k * 1.15)) ** 0.8,
      puff = 7 + 9 * k,
      flash = (r: number, turn: number) =>
        Array.from({ length: 16 }, (_, j) => {
          const b = (j / 16) * Math.PI * 2 + turn,
            d = r * (j % 2 ? 0.52 : 0.85 + 0.3 * hash(i * 9 + j));
          return s.at({ x: at.x + Math.cos(b) * d, y: at.y + Math.sin(b) * d });
        });
    if (!plain)
      g.fillStyle(0xf4e6dc, 0.55 * (1 - k)).fillPoints(
        billow(puff, puff * 0.85, i, { n: 26, puffs: 4 }).map((q) =>
          s.at({ x: at.x + q.x, y: at.y - 8 * k + q.y }),
        ),
        true,
      );
    const r = 17 * easeOut(Math.min(1, k * 1.8));
    g.fillStyle(GOLD.ink, 0.85 * a).fillPoints(flash(r * 1.14, i), true);
    g.fillStyle(GOLD.base, a).fillPoints(flash(r, i), true);
    g.fillStyle(0xffffff, a).fillPoints(flash(r * 0.5, i + 0.2), true);
  }
}

/** Scraps of red paper: thrown, turning over as they fall, lying still. */
function scraps(on: G, s: Stage, t: number, plain: boolean, flat: number) {
  const g = faded(on, 1 - smoothstep(2.1, 2.46, t));
  for (const o of POLES)
    for (let j = 0; j < (plain ? 12 : 26); j++) {
      const i = j % PAIRS,
        from = popsAt(o, i),
        q = t - from;
      if (q <= 0) continue;
      const high = 26 + (i / PAIRS) * 82,
        out = (hash(j * 5 + o.way) - 0.55) * 62,
        lands = 0.42 + 0.5 * (i / PAIRS) + 0.16 * hash(j),
        k = Math.min(1, q / lands),
        lie = (hash(j * 3 + 1) * 2 - 1) * 24 * flat + 9,
        c = {
          x: Math.max(
            -130,
            Math.min(
              130,
              o.way * (FOOT - 28) +
                o.way * out * easeOut(k) +
                5 * Math.sin(q * 9 + j) * (1 - k),
            ),
          ),
          y: mix(
            -high - 26 * Math.sin(Math.PI * Math.min(1, k * 1.4)) * (1 - k),
            lie,
            k ** 1.7,
          ),
        },
        turn = hash(j) * 6 + (1 - k) * 9,
        // Turning over in the air; flat on the floor.
        thin = k < 1 ? 0.35 + 0.65 * Math.abs(Math.sin(q * 11 + j)) : 0.5,
        r = mix(3.4, 5.2, hash(j + 7)),
        p = (u: number, v: number) => {
          const px = u * Math.cos(turn) - v * Math.sin(turn),
            py = u * Math.sin(turn) + v * Math.cos(turn);
          return s.at({ x: c.x + px * r, y: c.y + py * r * thin });
        };
      solidShape(
        g,
        [p(-1, -0.6), p(0.9, -0.75), p(1, 0.6), p(-0.8, 0.7)],
        [PAPER.base, PAPER.lit, PAPER.shade, GOLD.base][j % 4],
        PAPER.ink,
        0.9 * s.u,
      );
    }
}

export const CRACKER_STRINGS: DrawnEntrance = {
  length: LENGTH,
  still: 0.85,
  reach: { w: 268, h: 150, feet: 0.685 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    _front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      up = upAt(t),
      out = 1 - smoothstep(2.1, 2.46, t);
    for (const o of POLES)
      softPool(
        under,
        s,
        { x: o.way * 88, y: 7, w: 82, flat },
        0xff7a3d,
        0.7 *
          smoothstep(o.lit, o.lit + 0.2, t) *
          (1 - smoothstep(o.lit + CLIMB, o.lit + CLIMB + 0.4, t)) *
          out,
        plain ? 3 : 6,
      );
    scraps(under, s, t, plain, flat);
    if (up > 0.02) {
      // The bent tips fade as they go under, so no lone hooks are left.
      const pen = faded(
        aboveFloor(under, s.at({ x: 0, y: 4 }).y),
        smoothstep(0.12, 0.4, up),
      );
      for (const o of POLES) {
        const load = 1 - span(t, o.lit, o.lit + CLIMB),
          line = poleLine(o, up, load),
          tip = line[4];
        contactShadow(
          under,
          s,
          { x: o.way * FOOT, y: 3, w: 15 },
          Math.min(1, up * 2),
        );
        pole(pen, s, line, plain);
        cord(pen, s, o, tip, t, plain);
        pops(under, s, o, tip, t, plain);
      }
    }
  },
};
