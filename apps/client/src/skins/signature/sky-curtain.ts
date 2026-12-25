import { BATTLE_GROUND_FLAT } from "../../ground";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import {
  limb,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";
import { winnerShadow } from "./winner-shadow";

/**
 * Sky-curtain (Borealis, Mythical): "The whole sky ripples with light behind
 * you". The winner stands on a frozen lake among snowy pines; one ribbon of
 * northern light winds down the sky from far away to right over them, its
 * ripples running along it, and the ice mirrors it.
 *
 * Seconds: ice and pines 0–0.4, the ribbon unwinds 0.12–0.62, ripples to
 * 2.35, lifts away by 3.
 */
const LENGTH = 3;

const DARK = 0x0b2744;
/** The ribbon's light, from its hem up. */
const RIBBON = {
  hem: 0xff8fc4,
  low: 0xb6ffe6,
  mid: 0x2fe0bd,
  high: 0x2a86d6,
  top: 0x5a4fd0,
};
const ICE = {
  ink: 0x2b5c7e,
  snow: 0xf6fcff,
  snowShade: 0xb9d7ea,
  pale: 0xa9dcf0,
  base: 0x6fb7dc,
  deep: 0x3577a8,
};
const PINE = {
  ink: 0x0c2530,
  shade: 0x164a4c,
  base: 0x23706a,
  trunk: 0x4a3128,
  snow: 0xf2fbff,
  snowShade: 0xa9cfe0,
};

/**
 * The ribbon's line over the winner, `u` from near (0) to far (1): it winds
 * from side to side, each turn smaller and higher as it goes away.
 */
const SWINGS = 4;
const away = (u: number) => 1 - (1 - u) ** 1.25;
const along = (u: number, t: number): Pt => {
  const far = away(u);
  return {
    x: mix(146, 84, far) * -Math.cos(u * SWINGS * Math.PI) + 16 * far,
    y:
      mix(-62, -156, far) +
      (1 - far) *
        (4 * Math.sin(u * 30 - t * 7) + 2.5 * Math.sin(u * 13 + t * 2)),
  };
};
/** How much of a swing's reach it takes to stand up again after a turn. */
const FOLD = 0.42;
/** It comes to a point where it turns back, so no side of it is upright. */
const folded = (u: number) => {
  const fromTurn = 1 - Math.abs(Math.cos(u * SWINGS * Math.PI));
  return Math.sin((Math.min(1, fromTurn / FOLD) * Math.PI) / 2);
};
/**
 * How tall it stands there: near parts tower, a ripple runs along, and it
 * thins to a point at `end`, where it has unwound to.
 */
const tallAt = (u: number, t: number, end: number) =>
  mix(66, 13, away(u)) *
  folded(u) *
  (0.82 + 0.12 * Math.sin(u * 40 - t * 8) + 0.06 * Math.sin(u * 83 - t * 5)) *
  smoothstep(end - 0.01, end + 0.13, u);

/** Its bright hem's share of its full width: finer far away, and thin to a
 *  point at both of the ribbon's ends. */
const hemAt = (u: number, end: number) =>
  mix(1, 0.35, u) *
  smoothstep(end + 0.01, end + 0.12, u) *
  (1 - smoothstep(0.86, 1, u));

/** A swing's hem goes on round the turn this far, thinning out, over the
 *  start of the next one's, which comes in as it goes: no joint, no cut. */
const ROUND_TURN = 0.05;
/** One swing of it, from turn to turn: `from` its near end, `to` its far. */
function swing(
  g: G,
  s: Stage,
  t: number,
  {
    from,
    to,
    end,
    lift,
    a,
  }: { from: number; to: number; end: number; lift: number; a: number },
  plain: boolean,
) {
  if (to - from < 0.01 || a <= 0) return;
  const n = Math.max(3, Math.ceil((to - from) * (plain ? 60 : 84))),
    /** The line `h` of the way from its hem (0) to its top (1), as far as
     *  `last`. It leans less where it is low, so its ends are points. */
    line = (h: number, last = to) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = mix(from, last, i / n),
          p = along(u, t),
          tall = tallAt(u, t, end) * h;
        return s.at({
          x: p.x + Math.min(5 * h, tall / 3) * Math.sin(u * 9 + t),
          y: p.y - tall - lift,
        });
      }),
    hem = line(0),
    upTo = (h: number) => [...hem, ...line(h).reverse()],
    steps = plain ? 5 : 9;
  g.fillStyle(DARK, 0.3 * a).fillPoints(upTo(0.72), true);
  g.fillStyle(DARK, 0.25 * a).fillPoints(upTo(0.42), true);
  for (let i = 0; i < steps; i++) {
    const h = 1 - i / steps,
      colour =
        h > 0.6
          ? mixColour(RIBBON.high, RIBBON.top, (h - 0.6) / 0.4)
          : h > 0.25
            ? mixColour(RIBBON.mid, RIBBON.high, (h - 0.25) / 0.35)
            : mixColour(RIBBON.low, RIBBON.mid, h / 0.25);
    g.fillStyle(colour, (mix(4.2, 1.7, h) / steps) * a).fillPoints(
      upTo(h),
      true,
    );
  }
  // Rays in it, the bright ones running along with the ripple.
  if (!plain)
    for (let i = 0; i < 54; i++) {
      const u = (i + 0.6 * hash(i)) / 54;
      if (u < from || u > to) continue;
      const p = along(u, t),
        shine = 0.5 + 0.5 * Math.sin(u * 40 - t * 8),
        tall = tallAt(u, t, end) * mix(0.5, 1, shine),
        w = mix(6, 1.6, u),
        [b, c, d] = [
          s.at({ x: p.x - w, y: p.y - lift }),
          s.at({ x: p.x + w, y: p.y - lift }),
          s.at({ x: p.x + 4 * Math.sin(u * 9 + t), y: p.y - tall - lift }),
        ];
      g.fillStyle(0xe9fff6, mix(0.06, 0.3, shine) * a);
      g.fillTriangle(b.x, b.y, c.x, c.y, d.x, d.y);
    }
  const round = Math.min(1, to + ROUND_TURN),
    hemLine = line(0, round),
    hemmed = (w: number) =>
      limb(
        hemLine,
        (k) => {
          const u = mix(from, round, k),
            starts = from > end ? smoothstep(from, from + ROUND_TURN, u) : 1,
            goesOn = to < 1 ? 1 - smoothstep(to, round, u) : 1;
          return w * s.u * hemAt(u, end) * starts * goesOn;
        },
        2 * n,
      );
  g.fillStyle(RIBBON.hem, 0.9 * a).fillPoints(hemmed(2.2), true);
  g.fillStyle(0xfff4fa, a).fillPoints(hemmed(0.9), true);
}

/** Where its near end is by `t`: 1 is far away, 0 right over us. */
const unwound = (t: number) => 1 - smoothstep(0.12, 0.62, t);
/** The ribbon as far as it has unwound, its far swings first. */
function ribbon(g: G, s: Stage, t: number, plain: boolean) {
  const near = unwound(t),
    leave = span(t, 2.35, LENGTH),
    lift = 26 * leave * leave;
  for (let i = SWINGS - 1; i >= 0; i--)
    swing(
      g,
      s,
      t,
      {
        from: Math.max(near, i / SWINGS),
        to: (i + 1) / SWINGS,
        end: near,
        lift,
        a: Math.min(1, (t - 0.1) * 8) * (1 - leave),
      },
      plain,
    );
}

/** The lake's edge: broken, not round. Each corner's turn and reach. */
const SHEET = Array.from({ length: 17 }, (_, i) => ({
  turn: ((i + 0.45 * hash(i + 2)) / 17) * TAU,
  far: mix(0.86, 1.06, hash(i * 5 + 1)),
}));
/** The ice: a snowy lip, clear ice darker toward its middle, cracks. */
function ice(g: G, s: Stage, t: number, flat: number, a: number) {
  const open = easeOut(span(t, 0, 0.36)),
    f = flat * 0.66,
    sheet = (r: number, dy: number) =>
      SHEET.map((c) =>
        s.at({
          x: Math.cos(c.turn) * r * c.far * open,
          y: Math.sin(c.turn) * r * c.far * f * open + dy,
        }),
      );
  g.fillStyle(0x0b1f33, 0.3 * a).fillPoints(sheet(160, 6), true);
  g.fillStyle(ICE.snowShade, a).fillPoints(sheet(157, 3.4), true);
  g.fillStyle(ICE.snow, a).fillPoints(sheet(157, 0), true);
  g.fillStyle(ICE.ink, a).fillPoints(sheet(144, 1), true);
  g.fillStyle(ICE.pale, a).fillPoints(sheet(142, 2.4), true);
  g.fillStyle(ICE.base, a).fillPoints(sheet(130, 3), true);
  g.fillStyle(ICE.deep, 0.7 * a).fillPoints(sheet(98, 4), true);
}

/** The mirror's colours: which, how far down the streaks, how strong. */
const MIRROR = [
  [RIBBON.top, 1, 0.16],
  [RIBBON.high, 0.8, 0.24],
  [RIBBON.mid, 0.58, 0.34],
  [RIBBON.low, 0.32, 0.4],
] as const;
/**
 * The ribbon mirrored in the ice: its near swing upside down, the hem along
 * the far shore and streaks reaching toward us, as long as the ribbon is
 * tall there. It comes, ripples and goes with the ribbon.
 */
function mirrored(
  g: G,
  s: Stage,
  t: number,
  flat: number,
  a: number,
  plain: boolean,
) {
  const n = plain ? 20 : 44,
    end = unwound(t),
    lit = a * (1 - span(t, 2.35, LENGTH)),
    from = Math.max(end, 0.012);
  if (lit <= 0 || from > 0.9 / SWINGS) return;
  const cols = Array.from({ length: n + 1 }, (_, i) => {
    const u = mix(from, 0.95 / SWINGS, i / n),
      x = along(u, t).x * 0.8,
      shore = 112 * flat * 0.66 * Math.sqrt(Math.max(0, 1 - (x / 130) ** 2)),
      // Every other one shorter: broken by the ice's ripples.
      streak = i % 2 ? 1 : mix(0.62, 0.86, hash(i)),
      ends = Math.sin((i / n) * Math.PI) ** 0.4;
    return {
      x,
      y: 4 - shore,
      long: Math.min(1.9 * shore, tallAt(u, t, end) * 1.05) * streak * ends,
    };
  });
  const hem = cols.map((c) => s.at({ x: c.x, y: c.y }));
  for (const [colour, down, k] of MIRROR)
    g.fillStyle(colour, k * lit).fillPoints(
      [
        ...hem,
        ...cols.map((c) => s.at({ x: c.x, y: c.y + c.long * down })).reverse(),
      ],
      true,
    );
  g.lineStyle(2.4 * s.u, RIBBON.hem, 0.7 * lit).strokePoints(hem);
}

/** Cracks across the ice from under the winner, and their shadow over them. */
function cracks(g: G, s: Stage, t: number, flat: number, a: number) {
  const f = flat * 0.66,
    run = easeOut(span(t, 0.1, 0.5));
  for (let i = 0; i < 6; i++) {
    const turn = ((i + 0.6 * hash(i + 40)) / 6) * TAU,
      line = Array.from({ length: 5 }, (_, j) => {
        const r = mix(16, 122, (j / 4) * run),
          bend = turn + 0.16 * (hash(i * 7 + j) - 0.5) * j;
        return s.at({
          x: Math.cos(bend) * r,
          y: Math.sin(bend) * r * f + 2,
        });
      }),
      fork = line[2],
      side = s.at({
        x: Math.cos(turn + 0.42) * mix(60, 108, run),
        y: Math.sin(turn + 0.42) * mix(60, 108, run) * f + 2,
      });
    g.lineStyle(2.2 * s.u, ICE.deep, 0.5 * a).strokePoints(line);
    g.lineStyle(1.1 * s.u, ICE.snow, 0.9 * a).strokePoints(line);
    g.lineStyle(0.9 * s.u, ICE.snow, 0.7 * a * run).lineBetween(
      fork.x,
      fork.y,
      side.x,
      side.y,
    );
  }
  winnerShadow(g, s, flat, a);
}

/** The pines round the lake, the furthest first. */
const PINES = [
  { x: -96, y: -23, tall: 50, lean: 0 },
  { x: 100, y: -24, tall: 46, lean: 0.02 },
  { x: 122, y: -14, tall: 66, lean: -0.02 },
  { x: -124, y: -12, tall: 72, lean: 0.02 },
  { x: 146, y: -2, tall: 50, lean: 0.03 },
  { x: -149, y: 1, tall: 54, lean: -0.03 },
];
/** One pine: four skirts of needles, snow on each, in a drift of its own. */
function pine(g: G, s: Stage, i: number, t: number, a: number) {
  const p = PINES[i],
    up = pop(span(t, 0.04 + i * 0.03, 0.34 + i * 0.03));
  if (up <= 0 || a <= 0) return;
  const h = p.tall * up,
    w = p.tall * 0.3 * mix(0.6, 1, up),
    at = (dx: number, k: number) =>
      s.at({ x: p.x + dx + p.lean * h * k, y: p.y - h * k }),
    foot = s.at({ x: p.x, y: p.y + 1 });
  g.fillStyle(0x0b2036, 0.35 * a).fillEllipse(
    foot.x + 4 * s.u,
    foot.y + 2 * s.u,
    w * 2.9 * s.u,
    w * 0.8 * s.u,
  );
  solidShape(
    g,
    [at(-2.4, 0), at(2.4, 0), at(2, 0.2), at(-2, 0.2)],
    PINE.trunk,
    PINE.ink,
    1.4 * s.u,
    a,
  );
  for (let j = 0; j < 4; j++) {
    const low = 0.12 + j * 0.2,
      high = Math.min(1, low + 0.38),
      half = w * (1 - j * 0.22),
      skirt = [
        at(0, high),
        at(half * 0.5, mix(low, high, 0.42)),
        at(half, low),
        at(half * 0.42, low + 0.035),
        at(0, low - 0.03),
        at(-half * 0.42, low + 0.035),
        at(-half, low),
        at(-half * 0.5, mix(low, high, 0.42)),
      ];
    solidShape(g, skirt, PINE.base, PINE.ink, 1.7 * s.u, a);
    // The side away from the light, then snow along the other.
    g.fillStyle(PINE.shade, a).fillPoints(
      [skirt[0], skirt[1], skirt[2], skirt[3], skirt[4]],
      true,
    );
    const snow = [
      at(0, high),
      at(half * 0.3, mix(low, high, 0.6)),
      at(half * 0.04, mix(low, high, 0.52)),
      at(-half * 0.14, mix(low, high, 0.3)),
      at(-half * 0.4, mix(low, high, 0.26)),
      at(-half * 0.86, low + 0.02),
      at(-half * 0.5, mix(low, high, 0.46)),
    ];
    g.fillStyle(PINE.snow, a).fillPoints(snow, true);
  }
  g.fillStyle(PINE.snowShade, a).fillEllipse(
    foot.x,
    foot.y + 1.2 * s.u,
    w * 2.1 * s.u,
    w * 0.62 * s.u,
  );
  g.fillStyle(PINE.snow, a).fillEllipse(
    foot.x - 1 * s.u,
    foot.y - 0.8 * s.u,
    w * 1.9 * s.u,
    w * 0.46 * s.u,
  );
}

export const SKY_CURTAIN: DrawnVictory = {
  length: LENGTH,
  still: 0.9,
  reach: { w: 350, h: 240, feet: 0.728 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      stay = Math.min(1, t * 7) * (1 - span(t, 2.4, LENGTH));
    ribbon(under, s, t, plain);
    ice(under, s, t, flat, stay);
    mirrored(under, s, t, flat, stay, plain);
    cracks(under, s, t, flat, stay);
    for (let i = 0; i < PINES.length; i++) pine(under, s, i, t, stay);
  },
};
