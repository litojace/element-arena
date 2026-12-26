import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import {
  cutStar,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Meteor finale (level 35): three stars fall and hit the floor one after
 * another, at the winner's left, at the right, and behind. Each stays stuck
 * in the crater it made, and a fountain of sparks bends up out of it and
 * rains back round it.
 *
 * Seconds: hits at 0.2, 0.42 and 0.64; the fountains are up 0.25 s after
 * each, sink 1.7–2.4 while the stars cool, and all of it fades 2.5–3.
 */
const LENGTH = 3;

const INK = 0x3a2412;
const GOLD = { ink: INK, lit: 0xfff6cf, shade: 0xffbf3f };
const COLD = { lit: 0xd9c9a8, shade: 0x9b7c55 };
const FIRE = { hot: 0xff8a2c, core: 0xffe08a };
const MINT = { base: 0x5fe0bd, lit: 0xd8fff1, shade: 0x1f9c8c };
const EARTH = { ink: 0x2c2230, shade: 0x4a3d4c, base: 0x6f5d6b, lit: 0xa08c96 };

/** Where each lands, when, how big it is, and how high its fountain goes. */
interface Fall {
  x: number;
  y: number;
  hit: number;
  r: number;
  high: number;
  wide: number;
  seed: number;
}
/** How long a star is on its way. */
const FLIGHT = 0.2;
/** How far up it comes into sight. */
const DROP = 100;
const FALLS: Fall[] = [
  // The one behind first: the other two are nearer to us.
  { x: 0, y: -26, hit: 0.64, r: 24, high: 128, wide: 72, seed: 3 },
  { x: -84, y: -2, hit: 0.2, r: 25, high: 88, wide: 36, seed: 1 },
  { x: 84, y: -2, hit: 0.42, r: 25, high: 96, wide: 36, seed: 2 },
];

/** Coming down on a slant, a tail of fire behind it. */
function falling(g: G, s: Stage, o: Fall, t: number) {
  const k = span(t, o.hit - FLIGHT, o.hit);
  if (k <= 0 || k >= 1) return;
  const left = 1 - k * k * 0.6 - k * 0.4,
    slant = 0.24,
    p = s.at({ x: o.x + left * DROP * slant, y: o.y - 8 - left * DROP }),
    a = Math.min(1, k * 5),
    long = (34 + 30 * k) * s.u,
    tail = (w: number, l: number): Pt[] => {
      const nx = 1 / Math.hypot(1, slant),
        ny = slant * nx,
        dx = ny,
        dy = -nx;
      return [
        { x: p.x - nx * w * s.u, y: p.y - ny * w * s.u },
        {
          x: p.x + dx * l * 0.55 - nx * w * 0.62 * s.u,
          y: p.y + dy * l * 0.55,
        },
        { x: p.x + dx * l, y: p.y + dy * l },
        { x: p.x + dx * l * 0.5 + nx * w * 0.66 * s.u, y: p.y + dy * l * 0.5 },
        { x: p.x + nx * w * s.u, y: p.y + ny * w * s.u },
      ];
    };
  g.fillStyle(FIRE.hot, 0.9 * a).fillPoints(tail(10, long), true);
  g.fillStyle(FIRE.core, a).fillPoints(tail(5.5, long * 0.66), true);
  cutStar(g, p.x, p.y, o.r * 0.8 * s.u, GOLD, a, k * 2.4 + o.seed);
}

/** The crater: a dark dish, and a broken lip of floor pushed up round it. */
function crater(g: G, s: Stage, o: Fall, t: number, a: number, near: boolean) {
  const k = easeOut(span(t, o.hit, o.hit + 0.12));
  if (k <= 0) return;
  const rx = 27 * k,
    ry = 9.5 * k,
    c = s.at(o);
  if (!near) {
    g.fillStyle(EARTH.ink, a).fillEllipse(
      c.x,
      c.y,
      rx * 2 * s.u,
      ry * 2 * s.u,
      24,
    );
    g.fillStyle(EARTH.shade, a).fillEllipse(
      c.x,
      c.y - 0.8 * s.u,
      rx * 1.6 * s.u,
      ry * 1.3 * s.u,
      20,
    );
  }
  for (let i = 0; i < 9; i++) {
    const b = ((i + 0.5 + 0.3 * (hash(i + o.seed * 9) - 0.5)) / 9) * TAU,
      front = Math.sin(b) > 0;
    if (front !== near) continue;
    const size = mix(7, 10.5, hash(i + o.seed * 17)) * k,
      x = o.x + Math.cos(b) * rx,
      y = o.y + Math.sin(b) * ry,
      lean = Math.cos(b) * 0.55,
      at = (dx: number, dy: number) =>
        s.at({ x: x + dx * size - dy * size * lean, y: y + dy * size }),
      tip = -0.75 - 0.35 * hash(i + o.seed * 5);
    solidShape(
      g,
      [
        at(-0.72, 0.22),
        at(-0.42, tip * 0.8),
        at(0.12, tip),
        at(0.62, tip * 0.5),
        at(0.74, 0.22),
      ],
      EARTH.base,
      EARTH.ink,
      1.5 * s.u,
      a,
    );
    g.fillStyle(EARTH.lit, a).fillPoints(
      [at(-0.72, 0.22), at(-0.42, tip * 0.8), at(0.12, tip), at(-0.14, 0.1)],
      true,
    );
  }
}

/** Sparks thrown up out of a crater: solid jets that bend over, then drops. */
function fountain(
  g: G,
  s: Stage,
  o: Fall,
  t: number,
  a: number,
  plain: boolean,
) {
  const up =
    easeOut(span(t, o.hit, o.hit + 0.26)) * (1 - smoothstep(1.7, 2.4, t));
  if (up <= 0.02) return;
  const jets = plain ? 4 : 6,
    foot = o.y - 8;
  for (let i = 0; i < jets; i++) {
    const v = (i / (jets - 1)) * 2 - 1,
      reach = v * o.wide * (0.86 + 0.14 * Math.sin(t * 5 + i)),
      high =
        o.high *
        up *
        (1 - 0.34 * v * v) *
        (0.95 + 0.05 * Math.sin(t * 8 + i * 2)),
      /** Up and over: `k` 0 at the foot, 1 back down near the floor. */
      on = (k: number): Pt => ({
        x: o.x + reach * k,
        y: foot - high * 4 * 0.27 * k * (2 - k) * 0.926 + high * 0.75 * k ** 3,
      }),
      n = 11,
      edge = (way: number, w: number) =>
        Array.from({ length: n + 1 }, (_, j) => {
          const k = j / n,
            p = on(k);
          return s.at({ x: p.x + way * w * (1 - k) ** 0.7, y: p.y });
        }),
      jet = (w: number) => [...edge(-1, w), ...edge(1, w).reverse()],
      mint = i % 2 === 1;
    g.fillStyle(mint ? MINT.shade : FIRE.hot, a).fillPoints(jet(4.6), true);
    g.fillStyle(mint ? MINT.base : GOLD.shade, a).fillPoints(jet(3.1), true);
    g.fillStyle(mint ? MINT.lit : GOLD.lit, a).fillPoints(jet(1.3), true);
    // Small stars ride over it and rain down off its end, one behind another.
    const drops = plain ? 2 : 3;
    for (let d = 0; d < drops; d++) {
      const k = ((d + hash(i * 7 + o.seed)) / drops + t * 0.85) % 1,
        p = s.at(on(0.3 + 0.7 * k)),
        show = a * Math.min(1, k * 6, (1 - k) * 5) * Math.min(1, up * 1.4);
      cutStar(
        g,
        p.x,
        p.y,
        (mint ? 5 : 6.4) * s.u,
        mint
          ? { ink: 0x0f4a48, lit: MINT.lit, shade: MINT.base }
          : { ink: INK, lit: GOLD.lit, shade: GOLD.shade },
        show,
        t * 5 * Math.sign(v || 1) + d,
      );
    }
  }
}

/** The light of a hit, opening low over the floor. */
function burst(g: G, s: Stage, o: Fall, t: number) {
  const k = span(t, o.hit - 0.02, o.hit + 0.3),
    a = Math.min(1, k * 8) * (1 - k) ** 1.5;
  if (a <= 0) return;
  const n = 9;
  g.fillStyle(FIRE.core, a);
  for (let i = 0; i < n; i++) {
    const b = Math.PI * (1 + (i + 0.5) / n),
      from = 14 + 16 * easeOut(k),
      to = from + mix(14, 26, hash(i + o.seed)) * (1 - 0.5 * k),
      at = (r: number, off: number) =>
        s.at({
          x: o.x + Math.cos(b + off) * r,
          y: o.y - 5 + Math.sin(b + off) * r * 0.8,
        });
    g.fillPoints([at(from, -0.09), at(to, 0), at(from, 0.09)], true);
  }
}

export const THREE_FALLS: DrawnVictory = {
  length: LENGTH,
  still: 0.95,
  reach: { w: 284, h: 208, feet: 0.71 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      a = 1 - smoothstep(2.5, LENGTH, t),
      steps = plain ? 4 : 8;
    if (t <= 0 || a <= 0) return;
    for (const o of FALLS) {
      const hit = smoothstep(o.hit - 0.06, o.hit + 0.12, t),
        cool = smoothstep(1.7, 2.5, t);
      softPool(
        under,
        s,
        { x: o.x, y: o.y + 2, w: 86, flat },
        EARTH.ink,
        0.55 * a * hit,
        steps,
      );
      softPool(
        under,
        s,
        { x: o.x, y: o.y + 3, w: 98, flat },
        GOLD.shade,
        0.5 * a * hit * (1 - cool),
        steps,
      );
      crater(under, s, o, t, a, false);
      fountain(under, s, o, t, a, plain);
      if (t >= o.hit) {
        // Stuck where it hit, and still trembling a moment.
        const p = s.at({ x: o.x, y: o.y - 16 }),
          shake =
            0.16 * Math.sin((t - o.hit) * 42) * Math.exp(-(t - o.hit) * 9);
        cutStar(
          under,
          p.x,
          p.y,
          o.r * s.u,
          {
            ink: INK,
            lit: mixColour(GOLD.lit, COLD.lit, cool),
            shade: mixColour(GOLD.shade, COLD.shade, cool),
          },
          a,
          0.3 * (o.seed - 2) + shake,
        );
      }
      crater(under, s, o, t, a, true);
      burst(under, s, o, t);
      falling(under, s, o, t);
    }
  },
};
