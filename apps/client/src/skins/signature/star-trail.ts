import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { seasonLook } from "./season";
import {
  billow,
  cutStar,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Aurora Trails entrance (a season's entrance): two snowy peaks push up out
 * of the floor behind the fighter. The season's stars fall on the summits
 * and roll down the trails that zigzag over the snow, which light up behind
 * them, and come to rest at the fighter's feet.
 *
 * Seconds: the peaks 0–0.42, the first star on a summit at 0.38, the last at
 * the foot by 1.35; they sink back under their snow 1.75–2.35.
 */
const LENGTH = 2.45;
const LOOK = seasonLook("aurora");

const ROCK = { ink: 0x1b2742, shade: 0x33466c, base: 0x506a96, lit: 0x7e9ac2 };
const SNOW = { shade: 0xb4bdec, base: 0xdfeefa, lit: 0xfbfffe };
/** The line the mountains stand on, behind the feet. */
const BACK = -17;

/**
 * A peak: its foot from `left` to `right`, its summit, its two edges and the
 * ridge between its lit and its shaded side (shares of the way down, and
 * how far each point is off the straight line).
 */
interface Peak {
  left: number;
  right: number;
  top: Pt;
  ridge: number[];
  /** The trail over its face, summit to foot. */
  trail: Pt[];
}
const PEAKS: Peak[] = [
  {
    left: 8,
    right: 118,
    top: { x: 72, y: -106 },
    ridge: [0, 7, -5, 6, 12],
    trail: [
      { x: 72, y: -104 },
      { x: 91, y: -80 },
      { x: 58, y: -64 },
      { x: 102, y: -46 },
      { x: 54, y: -29 },
      { x: 98, y: -14 },
      { x: 72, y: -6 },
    ],
  },
  {
    left: -120,
    right: 18,
    top: { x: -66, y: -126 },
    ridge: [0, 8, -4, 9, 5],
    trail: [
      { x: -66, y: -124 },
      { x: -83, y: -96 },
      { x: -50, y: -78 },
      { x: -96, y: -59 },
      { x: -50, y: -42 },
      { x: -104, y: -24 },
      { x: -66, y: -12 },
      { x: -78, y: -5 },
    ],
  },
];
/** The stars: which peak, when each lands on its summit, where it stops. */
const STARS = [
  { peak: 1, at: 0.38, r: 11, rest: { x: -84, y: 9 } },
  { peak: 0, at: 0.48, r: 10, rest: { x: 62, y: 7 } },
  { peak: 1, at: 0.6, r: 9, rest: { x: -60, y: 3 } },
  { peak: 0, at: 0.7, r: 9, rest: { x: 84, y: 1 } },
  { peak: 1, at: 0.8, r: 8, rest: { x: -106, y: -1 } },
];
/** How long one falls, and how long it takes down the trail. */
const FALL = 0.32,
  ROLL = 0.56;

/** How far down its trail a star is, 0 to 1: faster and faster, then stops. */
const rolled = (t: number, at: number) =>
  smoothstep(-0.12, 1, span(t, at, at + ROLL));

/** A point of the trail, `k` of the way down, each stretch taking the same. */
function along(trail: Pt[], k: number): Pt {
  const at = Math.min(0.9999, Math.max(0, k)) * (trail.length - 1),
    i = Math.floor(at),
    a = trail[i],
    b = trail[i + 1];
  return { x: mix(a.x, b.x, at - i), y: mix(a.y, b.y, at - i) };
}

/** Everything on a peak, `up` of its height above the floor. */
const raised = (s: Stage, up: number): Stage => ({
  ...s,
  at: (p) => s.at({ x: p.x, y: p.y < BACK ? BACK + (p.y - BACK) * up : p.y }),
});

function mountain(
  g: G,
  s: Stage,
  m: Peak,
  seed: number,
  a: number,
  plain: boolean,
) {
  const n = 5,
    /** Down one side of it: a straight slope, broken a little. */
    edge = (foot: number, way: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = i / n,
          off = i % n ? (hash(seed + i * 3 + way) - 0.5) * 10 : 0;
        return {
          x: mix(m.top.x, foot, k ** 0.92) + off,
          y: mix(m.top.y, BACK, k) + off * 0.5,
        };
      }),
    left = edge(m.left, 1),
    right = edge(m.right, 2),
    ridge = m.ridge.map((off, i) => {
      const k = i / (m.ridge.length - 1);
      return {
        x: m.top.x + off + k * 10,
        y: mix(m.top.y, BACK, k),
      };
    }),
    draw = (pts: Pt[], colour: number, alpha = 1) =>
      g.fillStyle(colour, a * alpha).fillPoints(pts.map(s.at), true);
  solidShape(
    g,
    [...left, ...[...right].reverse()].map(s.at),
    ROCK.base,
    ROCK.ink,
    2 * s.u,
    a,
  );
  draw([...right, ...[...ridge].reverse()], ROCK.shade);
  // Rock showing through in slabs, on the side to the light.
  if (!plain)
    for (let i = 0; i < 4; i++) {
      const k = 0.55 + 0.11 * i,
        x = mix(mix(m.top.x, m.left, k), m.top.x, 0.25 + 0.5 * hash(seed + i)),
        y = mix(m.top.y, BACK, k);
      draw(
        [
          { x, y },
          { x: x + 13, y: y + 5 },
          { x: x + 5, y: y + 13 },
          { x: x - 9, y: y + 9 },
        ],
        ROCK.lit,
      );
    }
  /** Snow from the summit down to a torn edge `low` of the way. */
  const cap = (side: Pt[], low: number, colour: number, wave: number) => {
    const teeth = 7,
      at = (pts: Pt[], k: number) => along(pts, k);
    draw(
      [
        ...[0, 0.33, 0.66, 1].map((k) => at(side, k * low)),
        ...Array.from({ length: teeth }, (_, i) => {
          const k = (i + 1) / teeth,
            a0 = at(side, low),
            b0 = at(ridge, low * 1.06),
            down = (i % 2 ? 17 : -3) * (0.6 + 0.8 * hash(seed + i + wave));
          return { x: mix(a0.x, b0.x, k), y: mix(a0.y, b0.y, k) + down };
        }),
        ...[0.66, 0.33].map((k) => at(ridge, k * low)),
      ],
      colour,
    );
  };
  cap(left, 0.74, SNOW.base, 0);
  cap(left, 0.55, SNOW.lit, 20);
  cap(right, 0.68, SNOW.shade, 40);
}

/** The trail: a groove in the snow, wider as it comes nearer, lit so far. */
function trail(g: G, s: Stage, m: Peak, lit: number, a: number) {
  const steps = (m.trail.length - 1) * 3,
    ribbon = (to: number, wide: number, dy = 0) => {
      const mid = Array.from({ length: steps + 1 }, (_, i) =>
          along(m.trail, (i / steps) * to),
        ),
        side = (way: number) =>
          mid.map((p, i) => {
            const k = (i / steps) * to,
              // It runs out in the loose snow at the foot.
              w = wide * mix(1.4, 4.4, k) * (1 - smoothstep(0.92, 1, k));
            return s.at({ x: p.x, y: p.y + dy + way * w });
          });
      return [...side(-1), ...side(1).reverse()];
    };
  g.fillStyle(ROCK.ink, 0.8 * a).fillPoints(ribbon(1, 1.4), true);
  g.fillStyle(0x7f93cf, a).fillPoints(ribbon(1, 1), true);
  if (lit <= 0.01) return;
  g.fillStyle(LOOK.accent, 0.5 * a).fillPoints(ribbon(lit, 2.6), true);
  g.fillStyle(0x3fd6a6, a).fillPoints(ribbon(lit, 1.35), true);
  g.fillStyle(LOOK.core, a).fillPoints(ribbon(lit, 0.62), true);
}

/** Loose snow along the foot, thrown up as they rise and as they sink. */
function drift(g: G, s: Stage, t: number, a: number, plain: boolean) {
  const puff = 1 + 0.3 * Math.max(1 - span(t, 0.1, 0.7), span(t, 1.75, 2.2)),
    n = plain ? 8 : 13;
  for (const [k, colour, dy] of [
    [1.1, ROCK.ink, 0],
    [1, SNOW.shade, 0],
    [0.74, SNOW.base, -2.2],
    [0.46, SNOW.lit, -4],
  ] as const)
    for (let i = 0; i < n; i++) {
      const x = mix(-103, 104, i / (n - 1)),
        r = mix(11, 17, hash(i + 5)) * (plain ? 1.35 : 1) * puff,
        c = { x: x + 3 * Math.sin(t * 2 + i), y: BACK + 1 + 5 * hash(i + 9) };
      if (k === 1.1 && a < 0.9) continue;
      g.fillStyle(colour, a).fillPoints(
        billow(r * 1.35 * k, r * 0.62 * k, i, { n: 14, puffs: 3 }).map((p) =>
          s.at({ x: c.x + p.x, y: c.y + dy + p.y }),
        ),
        true,
      );
    }
}

export const STAR_TRAIL: DrawnEntrance = {
  length: LENGTH,
  still: 1.05,
  reach: { w: 266, h: 212, feet: 0.7 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 9) * (1 - smoothstep(2.1, LENGTH, t)),
      up = easeOut(span(t, 0, 0.42)) * (1 - smoothstep(1.75, 2.35, t));
    if (a <= 0) return;
    softPool(
      under,
      s,
      { x: 0, y: -4, w: 236, flat },
      LOOK.dark,
      0.5 * a,
      plain ? 4 : 9,
    );
    const hill = raised(s, up);
    PEAKS.forEach((m, i) => {
      if (up > 0.03) mountain(under, hill, m, i * 17 + 4, a, plain);
    });
    drift(under, s, t, a, plain);
    PEAKS.forEach((m, i) => {
      const lit = Math.max(
        0,
        ...STARS.filter((o) => o.peak === i).map((o) => rolled(t, o.at)),
      );
      if (up > 0.03) trail(under, hill, m, lit, a * span(up, 0.03, 0.3));
      softPool(
        under,
        s,
        { x: i ? -78 : 72, y: 3, w: 96, flat },
        LOOK.color,
        0.6 * a * smoothstep(0.8, 1, lit),
        plain ? 3 : 7,
      );
    });
    for (const star of STARS) {
      const fall = span(t, star.at - FALL, star.at);
      if (fall <= 0) continue;
      const m = PEAKS[star.peak],
        k = rolled(t, star.at),
        way = Math.min(1, k * 1.02),
        on = along(m.trail, way),
        // At every bend it hops, and at the end it stops on its own spot.
        bends = m.trail.length - 1,
        hop = k < 1 ? Math.abs(Math.sin(k * bends * Math.PI)) * 5 : 0,
        settle = smoothstep(0.86, 1, k),
        p =
          fall < 1
            ? hill.at({ x: m.top.x, y: mix(-150, m.top.y - 8, fall * fall) })
            : hill.at({
                x: mix(on.x, star.rest.x, settle),
                y: mix(on.y - hop, star.rest.y, settle) - star.r * 0.55,
              }),
        big = star.r * mix(0.72, 1, fall < 1 ? 0 : k) * s.u,
        shown = a * Math.min(1, fall * 4) * (1 - smoothstep(1.95, 2.35, t));
      if (fall < 1) {
        const tip = hill.at({
          x: m.top.x,
          y: mix(-150, m.top.y - 8, fall * fall),
        });
        under
          .fillStyle(LOOK.color, 0.8 * shown)
          .fillTriangle(
            p.x - big * 0.42,
            p.y,
            p.x + big * 0.42,
            p.y,
            tip.x,
            tip.y - (6 + 24 * fall) * fall * s.u,
          );
      } else if (k > 0.9)
        under
          .fillStyle(LOOK.dark, 0.35 * shown)
          .fillEllipse(p.x, p.y + big * 0.8, big * 1.5, big * 0.45, 14);
      cutStar(
        under,
        p.x,
        p.y,
        big,
        { ...LOOK.star, shade: mixColour(0x3fd6a6, LOOK.star.shade, 0.35) },
        shown,
        (star.peak ? -1 : 1) * k * Math.PI * 3,
      );
    }
  },
};
