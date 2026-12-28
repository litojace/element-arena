import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  disc,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Nova (the journey's level 65, Mythical): "A star gathers into a point of
 * light, then bursts into a nova". Threads of light are pulled up off the
 * floor into one bead beside the fighter's head, where it is seen filling; it
 * slips behind the shoulders and bursts into an eight-bladed star of cut
 * light that throws the fighter's shadow toward us.
 *
 * Seconds: gathers 0–0.48, slips behind by 0.6, open by 0.78, blades draw in
 * 1.6–2.15, its dust is on the floor and gone by 2.5.
 */
const LENGTH = 2.5;
const BURST = 0.6;

const INK = 0x6b2f06,
  DEEP = 0xe0641a,
  AMBER = 0xf39a1c,
  GOLD = 0xffc93f,
  PALE = 0xfff0b0,
  WHITE = 0xffffff;
const SHADOW = 0x1b1230;

/** The star's middle: behind the shoulders, so the face stays clear. */
const HEART: Pt = { x: 0, y: -67 };
/** Where the bead fills: clear of the widest head, under the health bar. */
const FILLS: Pt = { x: 54, y: -72 };
const SLIPS = 0.48;
/** The bead's middle at `t`: over the shoulder and in behind it. */
const beadAt = (t: number): Pt => {
  const k = easeIn(span(t, SLIPS, BURST));
  return {
    x: mix(FILLS.x, HEART.x, k),
    y: mix(FILLS.y, HEART.y, k) - 14 * Math.sin(Math.PI * k),
  };
};
/**
 * The eight blades, from straight up, clockwise: which way (degrees from up)
 * and how long. The upper slanting ones lean out, so they show under the
 * name over the fighter and past it; the lower ones end at the floor behind it.
 */
const BLADES = [
  { way: 0, long: 106 },
  { way: 68, long: 150 },
  { way: 95, long: 158 },
  { way: 136, long: 84 },
  { way: 180, long: 62 },
  { way: 224, long: 84 },
  { way: 265, long: 158 },
  { way: 292, long: 150 },
];

/** How long the blades are at `t`, as a share: out with a snap, then in. */
const openAt = (t: number) =>
  pop(span(t, BURST, BURST + 0.2)) * (1 - easeIn(span(t, 1.6, 2.15)));

/** A blade from the heart: two facets with a ridge between, sides hollow. */
function blade(
  g: G,
  s: Stage,
  turn: number,
  long: number,
  wide: number,
  tones: { lit: number; shade: number },
  alpha: number,
) {
  const dx = Math.cos(turn),
    dy = Math.sin(turn),
    at = (along: number, across: number) =>
      s.at({
        x: HEART.x + dx * along - dy * across,
        y: HEART.y + dy * along + dx * across,
      }),
    /** One facet, on side `k` of the ridge. */
    facet = (k: number) => [
      at(0, 0),
      at(wide * 0.6, k * wide),
      at(long * 0.34, k * wide * 0.5),
      at(long * 0.64, k * wide * 0.2),
      at(long, 0),
    ];
  // Light comes from the upper left: the side turned to it is the lit one.
  const upper = dx - dy > 0 ? -1 : 1;
  g.fillStyle(tones.lit, alpha).fillPoints(facet(upper), true);
  g.fillStyle(tones.shade, alpha).fillPoints(facet(-upper), true);
}

/** The whole star at one size, blade by blade, from the longest in front. */
function star(
  g: G,
  s: Stage,
  size: number,
  wide: number,
  turn: number,
  tones: { lit: number; shade: number },
  alpha: number,
) {
  for (const i of [1, 3, 5, 7, 4, 0, 2, 6])
    blade(
      g,
      s,
      (BLADES[i].way / 360) * TAU - Math.PI / 2 + turn,
      BLADES[i].long * size,
      wide * (i % 2 ? 0.8 : 1),
      tones,
      alpha,
    );
}

/** The threads: light lifted off the floor all round, curling into the bead. */
function gather(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const n = plain ? 12 : 26;
  for (let i = 0; i < n; i++) {
    const start = 0.22 * hash(i),
      k = span(t, start, start + 0.32);
    if (k <= 0 || k >= 1) continue;
    const turn = ((i + 0.5 * hash(i + 9)) / n) * TAU,
      far = mix(104, 160, hash(i + 5)),
      line = (p: number): Pt => {
        const q = easeIn(p),
          a = turn + 1.1 * q,
          r = far * (1 - q);
        return s.at({
          x: FILLS.x * q + Math.cos(a) * r,
          y: FILLS.y * q * (2 - q) + Math.sin(a) * r * flat,
        });
      },
      points = Array.from({ length: 7 }, (_, j) =>
        line(Math.max(0, k - 0.05 * j)),
      ),
      a = Math.min(1, k * 5, (1 - k) * 8),
      head = points[0];
    g.lineStyle(3.6 * s.u, INK, 0.45 * a).strokePoints(points);
    g.lineStyle(2 * s.u, GOLD, a).strokePoints(points);
    disc(g.fillStyle(PALE, a), head.x, head.y, 2.6 * s.u);
  }
}

/** The bead: swells as it is fed, and is squeezed small before it bursts. */
function bead(g: G, s: Stage, t: number) {
  const fed = easeOut(span(t, 0.08, 0.46)),
    held = span(t, SLIPS, BURST),
    a = 1 - span(t, BURST, BURST + 0.08),
    r = fed * mix(15, 5, easeIn(held)) * s.u;
  if (r <= 0 || a <= 0) return;
  const p = s.at(beadAt(t));
  g.fillStyle(AMBER, 0.07 * a);
  for (let k = 1.6; k < 3.8; k += 0.3) disc(g, p.x, p.y, r * k);
  disc(g.fillStyle(INK, 0.8 * a), p.x, p.y, r * 1.22);
  disc(g.fillStyle(AMBER, a), p.x, p.y, r * 1.08);
  disc(g.fillStyle(PALE, a), p.x - r * 0.1, p.y - r * 0.12, r * 0.84);
  disc(g.fillStyle(WHITE, a), p.x - r * 0.2, p.y - r * 0.24, r * 0.5);
}

/** Its light on the floor in wedges, and the fighter's shadow toward us. */
function floorLight(g: G, s: Stage, open: number, flat: number) {
  if (open <= 0) return;
  softPool(g, s, { x: 0, y: 0, w: 330, flat }, GOLD, 0.75 * open);
  for (let i = 0; i < 9; i++) {
    const turn = Math.PI * mix(-0.02, 1.02, i / 8),
      far = 158 * open,
      a = 0.055,
      p = s.at({ x: 0, y: -10 }),
      q = s.at({
        x: Math.cos(turn - a) * far,
        y: Math.sin(turn - a) * far * flat - 4,
      }),
      r = s.at({
        x: Math.cos(turn + a) * far,
        y: Math.sin(turn + a) * far * flat - 4,
      });
    // Not through the shadow, which is where its light can't reach.
    if (i === 4) continue;
    for (const k of [1, 0.8, 0.6])
      g.fillStyle(PALE, 0.17 * open).fillTriangle(
        p.x,
        p.y,
        mix(p.x, q.x, k),
        mix(p.y, q.y, k),
        mix(p.x, r.x, k),
        mix(p.y, r.y, k),
      );
  }
  // The shadow: shoulders, then the round of the head, softer further off.
  for (let i = 0; i < 4; i++) {
    const k = 1 + i * 0.1,
      head = Array.from({ length: 15 }, (_, j) => {
        const a = mix(-0.25, Math.PI + 0.25, j / 14);
        return s.at({
          x: Math.cos(a) * 30 * k,
          y: (30 + Math.sin(a) * 13 * k) * open,
        });
      });
    g.fillStyle(SHADOW, 0.15 * open).fillPoints(
      [s.at({ x: -17 * k, y: 0 }), s.at({ x: 17 * k, y: 0 }), ...head],
      true,
    );
  }
}

/** Gold dust: thrown out by the burst, it sinks, lies down and goes out. */
function dust(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const n = plain ? 9 : 26;
  for (let i = 0; i < n; i++) {
    const land = mix(1.45, 2.05, hash(i + 60)),
      k = span(t, BURST + 0.04, land);
    if (k <= 0) continue;
    const turn = hash(i + 21) * TAU,
      far = mix(46, 156, hash(i + 2)),
      out = easeOut(Math.min(1, k * 1.7)),
      floor = Math.sin(turn) * far * flat * 0.8,
      high = -HEART.y + mix(-14, 62, hash(i + 44)) * out,
      p = s.at({
        x: Math.cos(turn) * far * out + 5 * Math.sin(t * 5 + i) * (1 - k),
        y: mix(-high, floor, easeIn(k)),
      }),
      a = Math.min(1, k * 6) * (1 - span(t, land + 0.12, land + 0.42)),
      r = mix(1.6, 3.2, hash(i + 8)) * s.u,
      // It turns as it falls, and lies flat once it is down.
      tall = k < 1 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 6 + i)) : 0.4;
    if (a <= 0) continue;
    const gem = (z: number) => [
      { x: p.x, y: p.y - r * z * tall * 1.3 },
      { x: p.x + r * z, y: p.y },
      { x: p.x, y: p.y + r * z * tall * 1.3 },
      { x: p.x - r * z, y: p.y },
    ];
    g.fillStyle(INK, 0.7 * a).fillPoints(gem(1.35), true);
    g.fillStyle(GOLD, a).fillPoints(gem(1), true);
    g.fillStyle(PALE, a).fillPoints(gem(0.5), true);
  }
}

/** The nova open: an amber halo of blades, the gold star, a pale one in it. */
function nova(g: G, s: Stage, t: number, open: number, plain: boolean) {
  if (open <= 0.01) return;
  const a = Math.min(1, open * 3),
    breath = 1 + 0.02 * Math.sin(t * 9),
    heart = s.at(HEART);
  const glow = plain ? 4 : 12;
  g.fillStyle(AMBER, (0.5 / glow) * a);
  for (let i = 1; i <= glow; i++)
    disc(g, heart.x, heart.y, mix(18, 96, i / glow) * open * s.u);
  // A second burst behind, turned between the first one's blades.
  for (let i = 0; i < 8; i++)
    for (const [k, tones] of [
      [1.06, { lit: INK, shade: INK }],
      [1, { lit: AMBER, shade: DEEP }],
    ] as const)
      blade(
        g,
        s,
        ((i + 0.5) / 8) * TAU - Math.PI / 2,
        (i === 3 || i === 4 ? 54 : 84) * open * k,
        17 * k,
        tones,
        a,
      );
  // Finer rays between the blades, turning a little.
  if (!plain)
    for (let i = 0; i < 16; i++) {
      const turn = ((i + 0.5) / 16) * TAU + 0.05 * Math.sin(t * 3),
        long = (i % 2 ? 78 : 60) * open,
        low = Math.sin(turn) > 0.2 ? 0.8 : 1,
        p = (da: number, r: number) =>
          s.at({
            x: HEART.x + Math.cos(turn + da) * r,
            y: HEART.y + Math.sin(turn + da) * r,
          }),
        [b, c, d] = [p(-0.07, 16), p(0.07, 16), p(0, long * low)];
      g.fillStyle(GOLD, 0.65 * a).fillTriangle(b.x, b.y, c.x, c.y, d.x, d.y);
    }
  star(g, s, open * breath * 1.03, 29.5, 0, { lit: INK, shade: INK }, 0.85 * a);
  star(g, s, open * breath, 27, 0, { lit: GOLD, shade: AMBER }, a);
  star(g, s, open * 0.66, 16, 0, { lit: WHITE, shade: PALE }, a);
  disc(g.fillStyle(PALE, a), heart.x, heart.y, 17 * open * s.u);
  disc(g.fillStyle(WHITE, a), heart.x, heart.y, 12 * open * s.u);
}

export const NOVA: DrawnEntrance = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 362, h: 256, feet: 0.664 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      open = openAt(t);
    floorLight(under, s, open, flat);
    gather(under, s, t, flat, plain);
    bead(under, s, t);
    nova(under, s, t, open, plain);
    dust(under, s, t, flat, plain);
  },
};
