import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import { armor, helmet, HELMET_UP, type Pose, type Suit } from "./honor-armor";
import { faded } from "./pens";
import {
  billow,
  contactShadow,
  cutStar,
  outOf,
  softPool,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Guard of Honor (the Spire, floor 50): a violet runner unrolls under the
 * winner and three pairs of empty armor come up along it. They raise their
 * swords as one; the salute shakes the nearest one's helmet off, and two eyes
 * look out of its collar for it.
 *
 * Seconds: all up by 0.5, swords up at 0.8, the helmet slips at 1.15, lands
 * at 1.5; a hand feels for it from 1.7; down from 2.42 to 2.92.
 */
const LENGTH = 3;
const LEAVE = [2.42, 2.92];
/** How tall a suit stands with its sword up: how far it has to sink. */
const TALL = 134;
/** The pairs, far to near: beside the runner, up the floor, how big. No
 *  bigger: a Mythical's victory has to stay a quarter grander than this.
 *  Their swords go up past the ends of the winner's health bar. */
const PAIRS = [
  { x: 92, y: -31, size: 0.7 },
  { x: 102, y: -13, size: 0.81 },
  { x: 112, y: 5, size: 0.93 },
];
const NEAR = PAIRS.length - 1;
/** The clumsy one stands at the right. */
const CLUMSY = 1;
const SLIPS = 1.15,
  LANDS = 1.5;

const RUNNER = {
  ink: 0x2c1650,
  base: 0x6b3fc0,
  lit: 0x8f66e0,
  fold: 0x4a2894,
  gold: 0xf0b13c,
};

/** How far a suit of pair `i` stands out of the floor: a step and a settle. */
const outAt = (t: number, i: number) => {
  const k = span(t, 0.02 + i * 0.08, 0.32 + i * 0.08);
  return (
    (easeOut(k) + 0.05 * Math.sin(Math.PI * k) * k) *
    (1 - smoothstep(LEAVE[0], LEAVE[1], t) ** 1.2)
  );
};

/** The fallen helmet's flight: beside its suit, over the floor, its turn. */
function fallAt(t: number) {
  const LOW = 13.5,
    drop = span(t, SLIPS, LANDS),
    /** A bounce from `from` to `to`, `high` at its top. */
    hop = (from: number, to: number, high: number) => {
      const k = span(t, from, to);
      return 4 * high * k * (1 - k);
    },
    roll = easeOut(span(t, SLIPS, 2.1));
  return {
    x: 34 * roll,
    up:
      mix(HELMET_UP, LOW, drop * drop) +
      hop(SLIPS, LANDS, 5) +
      hop(LANDS, 1.76, 15) +
      hop(1.76, 1.92, 4),
    turn: 1.9 * roll,
  };
}

function poseAt(t: number, i: number, clumsy: boolean): Pose {
  const at = 0.46 + (NEAR - i) * 0.03,
    k = span(t, at, at + 0.3),
    // Swung up, a little past, back.
    salute = smoothstep(0, 1, k) + 0.05 * Math.sin(Math.PI * span(t, 0.74, 1)),
    pose: Pose = {
      salute,
      glint: span(t, 0.8 + i * 0.05, 1.15 + i * 0.05),
      rock: clumsy
        ? 0.16 *
          Math.sin((t - 0.78) * 24) *
          smoothstep(0.78, 0.9, t) *
          (1 - span(t, 1.05, SLIPS) * 0.4)
        : 0.05 * Math.sin((t - 0.78) * 24) * (1 - span(t, 0.78, 1.05)),
      feel: 0,
    };
  if (t < 0.78) pose.rock = 0;
  if (!clumsy || t < SLIPS) return pose;
  // Two eyes: a start, down after the helmet, a blink, up at the winner.
  const blink = 1 - Math.sin(Math.PI * span(t, 1.86, 2));
  return {
    ...pose,
    eyes: {
      open: smoothstep(SLIPS + 0.08, SLIPS + 0.2, t) * Math.max(0.12, blink),
      look: 1.6 - 3 * smoothstep(1.34, 1.5, t) + 3.4 * smoothstep(1.98, 2.1, t),
    },
    feel: smoothstep(1.6, 1.82, t),
  };
}

/** What is woven into it: soft folds across, lit above and shaded below, and
 *  the Spire's diamonds down its middle. */
function weave(
  g: G,
  s: Stage,
  { half, end }: { half: (y: number) => number; end: number },
  plain: boolean,
) {
  const across = (y: number, deep: number, tone: number) =>
    g
      .fillStyle(tone, 1)
      .fillPoints(
        [
          s.at({ x: -half(y), y }),
          s.at({ x: half(y), y: y + 1.5 }),
          s.at({ x: half(y + deep), y: y + 1.5 + deep }),
          s.at({ x: -half(y + deep), y: y + deep }),
        ],
        true,
      );
  for (const y of plain ? [-4] : [-22, -4, 8])
    if (y + 6 < end) {
      across(y, 3, RUNNER.lit);
      across(y + 3, 2.4, RUNNER.fold);
    }
  if (plain) return;
  for (const y of [-29, -13, 2.5]) {
    if (y + 5 > end) continue;
    const w = half(y) * 0.2;
    for (const [k, tone] of [
      [1, RUNNER.gold],
      [0.52, RUNNER.fold],
    ])
      g.fillStyle(tone, 1).fillPoints(
        [
          s.at({ x: -w * k, y }),
          s.at({ x: 0, y: y - 4.6 * k }),
          s.at({ x: w * k, y }),
          s.at({ x: 0, y: y + 4.6 * k }),
        ],
        true,
      );
  }
}
/** The runner: rolled out from behind the winner toward the camera. */
function runner(g: G, s: Stage, t: number, plain: boolean) {
  const open = easeOut(span(t, 0, 0.34)) * (1 - smoothstep(LEAVE[0], 2.86, t));
  if (open <= 0.01) return;
  const FAR = -36,
    NEAR_Y = 15,
    end = mix(FAR, NEAR_Y, open),
    half = (y: number) => mix(29, 41, (y - FAR) / (NEAR_Y - FAR)),
    strip = (a: number, b: number) => [
      s.at({ x: half(FAR) * a, y: FAR }),
      s.at({ x: half(FAR) * b, y: FAR }),
      s.at({ x: half(end) * b, y: end }),
      s.at({ x: half(end) * a, y: end }),
    ],
    fill = (pts: Pt[], tone: number) =>
      g.fillStyle(tone, 1).fillPoints(pts, true);
  // Its shadow on the floor, to its lower right.
  g.fillStyle(RUNNER.ink, 0.35).fillPoints(
    strip(-1, 1).map((p) => ({ x: p.x + 4 * s.u, y: p.y + 4 * s.u })),
    true,
  );
  g.lineStyle(3 * s.u, RUNNER.ink, 1).strokePoints(strip(-1, 1), true, true);
  fill(strip(-1, 1), RUNNER.base);
  weave(g, s, { half, end }, plain);
  fill(strip(-1, -0.95), RUNNER.lit);
  fill(strip(-0.9, -0.8), RUNNER.gold);
  fill(strip(0.8, 0.9), RUNNER.gold);
  // What is still rolled up, at its end.
  const roll = 1 - open;
  if (roll > 0.02) {
    const r = mix(2, 8, Math.sqrt(roll)),
      w = half(end) + 1.5,
      bar = [
        s.at({ x: -w, y: end - r }),
        s.at({ x: w, y: end - r }),
        s.at({ x: w, y: end + r * 0.6 }),
        s.at({ x: -w, y: end + r * 0.6 }),
      ];
    g.lineStyle(3 * s.u, RUNNER.ink, 1).strokePoints(bar, true, true);
    fill(bar, RUNNER.base);
    fill(
      [
        bar[0],
        bar[1],
        s.at({ x: w, y: end - r * 0.4 }),
        s.at({ x: -w, y: end - r * 0.4 }),
      ],
      RUNNER.lit,
    );
  } else if (!plain) {
    // A gold fringe.
    g.lineStyle(1.6 * s.u, RUNNER.gold, 1);
    for (let i = 0; i <= 14; i++) {
      const x = half(end) * mix(-0.97, 0.97, i / 14);
      g.strokePoints([s.at({ x, y: end + 1 }), s.at({ x, y: end + 5 })]);
    }
  }
}

/** Dust where a suit's feet break the floor. */
function dust(g: G, s: Stage, x: number, y: number, size: number, k: number) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 3; i++) {
    const way = i % 2 ? 1 : -1,
      r = mix(5, 8, hash(i + x)) * size * (0.5 + 0.6 * k);
    g.fillStyle(0xd9cff0, 0.55 * Math.min(1, k * 6) * (1 - k)).fillPoints(
      billow(r, r * 0.6, i, { n: 14, puffs: 3, roll: k * 2 }).map((p) =>
        s.at({
          x: x + way * (12 + 5 * i * easeOut(k)) * size + p.x,
          y: y + 1 - 6 * k * hash(i + 6) + p.y,
        }),
      ),
      true,
    );
  }
}

function guard(
  under: G,
  s: Stage,
  t: number,
  i: number,
  way: number,
  plain: boolean,
) {
  const spot = PAIRS[i],
    out = outAt(t, i),
    x = spot.x * way,
    clumsy = way === CLUMSY && i === NEAR;
  if (out > 0.01) {
    contactShadow(
      under,
      s,
      { x, y: spot.y, w: 40 * spot.size },
      Math.min(1, out * 2),
    );
    const pen = outOf(
        faded(under, smoothstep(0.02, 0.12, out)),
        s.at({ x: 0, y: spot.y + 2 }).y,
      ),
      sunk = (1 - out) * TALL,
      suit: Suit = {
        pen,
        // Each turns to the runner: its own x runs toward the winner.
        at: (dx, up) =>
          s.at({
            x: x - way * dx * spot.size,
            y: spot.y - (up - sunk) * spot.size,
          }),
        u: s.u * spot.size,
        far: i === 0,
        // Behind the near ones their small marks would only be noise.
        plain: plain || i < NEAR,
      };
    armor(suit, poseAt(t, i, clumsy));
    if (clumsy && t >= SLIPS) {
      const f = fallAt(t),
        c = Math.cos(f.turn),
        n = Math.sin(f.turn);
      contactShadow(
        under,
        s,
        { x: x - way * f.x * spot.size, y: spot.y + 5, w: 26 },
        span(t, 1.3, LANDS) * Math.min(1, out * 2),
      );
      helmet({
        ...suit,
        at: (hx, up) =>
          suit.at(f.x + hx * c + up * n, f.up - 5 + up * c - hx * n),
      });
    }
  }
  if (!plain) {
    dust(
      under,
      s,
      x,
      spot.y,
      spot.size,
      span(t, 0.03 + i * 0.08, 0.6 + i * 0.08),
    );
    dust(under, s, x, spot.y, spot.size, span(t, LEAVE[0], 2.96));
  }
}

/** A star at a raised sword's tip as the light reaches it. */
function tips(g: G, s: Stage, t: number, first: number) {
  for (let i = first; i <= NEAR; i++)
    for (const way of [-1, 1]) {
      const k = span(t, 1.02 + i * 0.05, 1.42 + i * 0.05);
      if (k <= 0 || k >= 1) continue;
      const { x, y, size } = PAIRS[i],
        // The hand, and sixty units of sword past it.
        p = s.at({ x: way * (x - 31.6 * size), y: y - 128 * size });
      cutStar(
        g,
        p.x,
        p.y,
        9 * size * s.u * Math.sin(Math.PI * k),
        { ink: 0x5a320c, lit: 0xfff6d0, shade: 0xf0b13c },
        Math.min(1, 3 * Math.sin(Math.PI * k)),
        k * 0.5,
      );
    }
}

export const HONOR_GUARD: DrawnVictory = {
  length: LENGTH,
  still: 1,
  reach: { w: 296, h: 170, feet: 0.74 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
    noBackRow = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      here = easeOut(span(t, 0.05, 0.4)) * (1 - smoothstep(2.5, 2.96, t));
    softPool(
      under,
      s,
      { x: 0, y: -8, w: 236, flat: flat * 0.42 },
      0x2c1650,
      0.42 * here,
      plain ? 3 : 6,
    );
    runner(under, s, t, plain);
    // Medium and Low keep the two nearest pairs: still two rows.
    const first = plain || noBackRow ? 1 : 0;
    for (let i = first; i <= NEAR; i++)
      for (const way of [-1, 1]) guard(under, s, t, i, way, plain);
    tips(under, s, t, plain ? NEAR : first);
  },
};
