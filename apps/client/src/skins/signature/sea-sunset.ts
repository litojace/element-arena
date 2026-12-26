import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import { faded } from "./pens";
import {
  above,
  arc,
  disc,
  limb,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Sunset (Seaside's finale): the floor behind the winner turns to a calm
 * evening sea. A big sun goes down into it, its light runs toward us in a
 * broken path, a small sailing boat crosses in front of it, and as gold goes
 * to red and violet the first star comes out over a palm islet.
 *
 * Seconds: sea and sky in by 0.5, the sun down 0.35–2.2, the boat across
 * 0.5–2.5, the star at 1.75, all thins out 2.45–3.
 */
const LENGTH = 3;
const SIZE = 0.94;
/** The far edge of the sea over the floor, and the sun's place along it. */
const HORIZON = -31;
const SUN = { x: 60, r: 27 };

const SKY = {
  gold: 0xffc04a,
  red: 0xff5f4d,
  violet: 0x7a4bd0,
  night: 0x33307e,
};
const SEA = { gold: 0x2f8fae, red: 0x3a5f9c, violet: 0x3b3f8c, lit: 0xffd98a };
const DUSK = { ink: 0x20163f, base: 0x3f2c63, lit: 0xff9a5e };
const PALM = {
  ink: 0x14223a,
  shade: 0x1f5a55,
  base: 0x35906a,
  lit: 0xf0b45c,
  trunk: 0x7a4a35,
};
const SAND = { ink: 0x6a3d34, base: 0xf0b878, lit: 0xffe2ae, shade: 0xb87a5c };

/** Two mixes: day's gold to red, then red to violet, by `k` of the evening. */
const evening = (
  c: { gold: number; red: number; violet: number },
  k: number,
) =>
  k < 0.5
    ? mixColour(c.gold, c.red, k * 2)
    : mixColour(c.red, c.violet, k * 2 - 1);

/** The sky: light spreading up from where the sun is, no edge anywhere. */
function sky(g: G, s: Stage, k: number, plain: boolean) {
  const steps = plain ? 7 : 18;
  for (let i = 0; i < steps; i++) {
    const f = 1 - i / steps,
      c = { x: SUN.x * (1 - f * 0.74), y: HORIZON + 3 },
      tone =
        f > 0.6
          ? mixColour(
              evening(SKY, Math.min(1, k + 0.3)),
              SKY.violet,
              (f - 0.6) / 0.4,
            )
          : evening(SKY, k * 0.8);
    g.fillStyle(tone, (plain ? 0.115 : 0.052) * (1 + 0.4 * (1 - f))).fillPoints(
      arc(
        c,
        mix(28, 92, f),
        mix(26, 72, f),
        Math.PI,
        Math.PI * 2,
        plain ? 16 : 26,
      ).map(s.at),
      true,
    );
  }
}

/** Three long thin clouds, lit from under by the sun. */
const CLOUDS = [
  { x: 74, y: -78, w: 34, h: 5 },
  { x: 14, y: -70, w: 25, h: 3.6 },
  { x: 96, y: -56, w: 20, h: 3.2 },
];
function clouds(g: G, s: Stage, t: number, k: number) {
  for (const [i, o] of CLOUDS.entries()) {
    const x = o.x + 5 * t * (i % 2 ? 1 : -1),
      line = (w: number, dy: number, h: number) =>
        limb(
          [-1, -0.45, 0.1, 0.6, 1].map((f, j) =>
            s.at({ x: x + f * w, y: o.y + dy + (j % 2 ? -1.3 : 0.7) }),
          ),
          (f) =>
            h *
            s.u *
            Math.sin(Math.PI * f) ** 0.7 *
            (1 + 0.25 * Math.sin(f * 14 + i)),
          14,
        );
    g.fillStyle(mixColour(0xff8f6b, SKY.night, k * 0.8), 0.8).fillPoints(
      line(o.w, 0, o.h),
      true,
    );
    g.fillStyle(mixColour(0xffe3a0, 0xff7a7a, k), 0.9).fillPoints(
      line(o.w * 0.8, o.h * 0.55, o.h * 0.42),
      true,
    );
  }
}

/** The sun: only what is over the horizon, in bands the haze cuts. */
function sun(g: G, s: Stage, down: number, k: number, plain: boolean) {
  const c = { x: SUN.x, y: HORIZON - 34 + 64 * down },
    far = s.at({ x: 0, y: HORIZON + 0.6 }).y,
    round = (r: number) =>
      above(
        arc(c, r, r, 0, Math.PI * 2, plain ? 22 : 34)
          .slice(1)
          .map(s.at),
        far,
      ),
    fill = (r: number, tone: number, a = 1) => {
      const pts = round(r);
      if (pts.length > 2) g.fillStyle(tone, a).fillPoints(pts, true);
    };
  for (const [by, a] of plain
    ? [[1.35, 0.2]]
    : [
        [1.75, 0.1],
        [1.5, 0.13],
        [1.28, 0.18],
      ])
    fill(SUN.r * by, evening(SKY, k * 0.6), a);
  fill(SUN.r + 1.6, mixColour(0xd8571c, 0x9c2450, k));
  fill(SUN.r, mixColour(0xffb02e, 0xff5a4a, k));
  fill(SUN.r * 0.84, mixColour(0xffd35c, 0xff8558, k));
  fill(SUN.r * 0.6, mixColour(0xfff0a8, 0xffc27a, k));
  // Haze lies across its foot in two thin bars.
  for (const [up, h] of [
    [5, 1.5],
    [11, 1],
  ]) {
    const y = HORIZON - up,
      half = Math.sqrt(Math.max(0, SUN.r ** 2 - (y - c.y) ** 2));
    if (half > 4)
      g.fillStyle(mixColour(0xff7a35, 0xb8346a, k), 0.75).fillPoints(
        [
          { x: c.x - half, y },
          { x: c.x + half * 0.7, y: y - h / 2 },
          { x: c.x + half, y: y + h / 2 },
          { x: c.x - half * 0.6, y: y + h },
        ].map(s.at),
        true,
      );
  }
}

/**
 * The sea: its far edge the clean line the sun sinks behind, its near edge
 * thinning out over the floor.
 */
const reachAt = (y: number, deep: number) =>
  Math.sqrt(Math.max(0, 1 - ((y - HORIZON - deep * 0.3) / (deep * 0.75)) ** 2));
function sea(
  g: G,
  s: Stage,
  t: number,
  k: number,
  deep: number,
  plain: boolean,
) {
  const steps = plain ? 9 : 20,
    tone = evening(SEA, k);
  for (let i = 0; i < steps; i++) {
    const f = 1 - 0.66 * (i / steps),
      w = 126 * mix(0.62, 1, f),
      sheet = [
        ...Array.from({ length: 13 }, (_, j) => ({
          x: w * (j / 6 - 1) * 0.93,
          y: HORIZON,
        })),
        ...arc(
          { x: 0, y: HORIZON },
          w,
          deep * f,
          0.12,
          Math.PI - 0.12,
          plain ? 14 : 22,
        ).map((p) => ({
          ...p,
          x: p.x * (1 + 0.012 * Math.sin(p.y * 0.8 + t * 3)),
        })),
      ];
    g.fillStyle(
      mixColour(tone, SEA.violet, 0.7 * (1 - f)),
      plain ? 0.21 : 0.115,
    ).fillPoints(sheet.map(s.at), true);
  }
  // The horizon, bright under the sun and lost at its ends.
  for (const [half, a] of [
    [112, 0.25],
    [74, 0.35],
    [40, 0.6],
  ])
    g.lineStyle(1.3 * s.u, mixColour(SEA.lit, 0xffa08a, k), a).strokePoints(
      [
        { x: SUN.x * 0.5 - half * 0.9 + 12, y: HORIZON },
        { x: Math.min(112, SUN.x * 0.6 + half), y: HORIZON },
      ].map(s.at),
    );
  // Swells: short curved lines, longer and wider apart toward us.
  const n = plain ? 11 : 26;
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n,
      y = HORIZON + 3 + (deep - 9) * f ** 1.5,
      room = 104 * reachAt(y, deep),
      x = (hash(i * 7) * 2 - 1) * room + 5 * Math.sin(t * 1.6 + i),
      w = mix(5, 17, f),
      a = 0.6 * (1 - Math.abs(x) / 124) * (1 - f * 0.55);
    g.lineStyle(
      mix(0.9, 1.7, f) * s.u,
      i % 3 ? mixColour(tone, 0xffffff, 0.45) : mixColour(tone, SKY.night, 0.5),
      a,
    ).strokePoints(
      [-1, -0.35, 0.35, 1].map((q, j) =>
        s.at({ x: x + q * w, y: y + (j % 3 ? -1.2 : 0.4) * mix(0.7, 1.5, f) }),
      ),
    );
  }
}
/** The sun's path on the water: broken lights, widening toward us. */
function path(
  g: G,
  s: Stage,
  t: number,
  k: number,
  deep: number,
  bright: number,
  plain: boolean,
) {
  const n = plain ? 11 : 17;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1),
      y = HORIZON + 1.6 + (deep - 8) * f ** 1.35,
      swing = Math.sin(t * 5 + i * 1.9),
      w = mix(20, 9, f) * (0.75 + 0.25 * swing) * (1 + 0.8 * hash(i)),
      x = SUN.x - 9 * f + 6 * f * Math.sin(t * 2.4 + i * 2.3),
      p = s.at({ x, y }),
      h = mix(1.5, 3.4, f);
    g.fillStyle(
      mixColour(0xffb347, 0xff6f6a, k),
      0.55 * bright * (1 - 0.5 * f),
    ).fillEllipse(p.x, p.y, w * 2.4 * s.u, h * 1.5 * s.u, 14);
    g.fillStyle(
      mixColour(0xfff2b8, 0xffcfa0, k),
      0.95 * bright * (1 - 0.45 * f),
    ).fillEllipse(p.x, p.y, w * 1.5 * s.u, h * 0.8 * s.u, 12);
  }
}

/** The boat: dark against the sun, its sail lit at the edge. */
function boat(g: G, s: Stage, t: number) {
  const go = span(t, 0.45, 2.6),
    a = Math.min(1, go * 7) * (1 - smoothstep(0.86, 1, go)),
    x = mix(110, 42, go),
    y = HORIZON + 4 + 0.7 * Math.sin(t * 4),
    rock = 0.06 * Math.sin(t * 3.2),
    at = (dx: number, up: number) =>
      s.at({
        x: x + dx * Math.cos(rock) + up * Math.sin(rock),
        y: y - up * Math.cos(rock) + dx * Math.sin(rock),
      });
  if (a <= 0) return;
  const pen = faded(g, a),
    q = s.at({ x, y: y + 2.4 });
  pen.fillStyle(DUSK.ink, 0.4).fillEllipse(q.x, q.y, 25 * s.u, 3.6 * s.u, 14);
  pen
    .fillStyle(DUSK.ink)
    .fillPoints([at(-11, 4.4), at(11, 4.4), at(7, -0.6), at(-7.5, -0.6)], true);
  pen
    .fillStyle(DUSK.lit)
    .fillPoints(
      [at(-11, 4.4), at(11, 4.4), at(10.4, 3.4), at(-10.4, 3.4)],
      true,
    );
  pen.lineStyle(1.3 * s.u, DUSK.ink).strokePoints([at(1.4, 4), at(1.4, 27)]);
  // She sails to the left: the big sail behind the mast, a jib before it.
  solidShape(
    pen,
    [at(2.6, 26), at(4.4, 17), at(10.5, 7.4), at(2.6, 7)],
    0xf7d6b0,
    DUSK.ink,
    1.1 * s.u,
  );
  pen
    .fillStyle(0xc98a8a)
    .fillPoints([at(4.4, 17), at(10.5, 7.4), at(5.4, 7.2), at(3.6, 16)], true);
  solidShape(
    pen,
    [at(0.2, 23), at(-8.4, 7), at(0.2, 7.4)],
    0xffb68f,
    DUSK.ink,
    1.1 * s.u,
  );
}

/** The islet at the left: a low sandy back, a leaning palm, a small one. */
const ISLE = { x: -86, y: HORIZON + 13 };
function islet(g: G, s: Stage, t: number, plain: boolean) {
  const { x, y } = ISLE,
    at = (dx: number, up: number) => s.at({ x: x + dx, y: y - up }),
    q = s.at({ x: x + 1, y: y + 2.6 });
  g.fillStyle(DUSK.ink, 0.34).fillEllipse(q.x, q.y, 76 * s.u, 10 * s.u, 22);
  // Foam where the sea meets it.
  g.fillStyle(0xffe9d2, 0.8).fillEllipse(
    q.x,
    q.y - 1.6 * s.u,
    (66 + 2 * Math.sin(t * 3)) * s.u,
    6.4 * s.u,
    22,
  );
  solidShape(
    g,
    [
      at(-31, -1),
      at(-25, 3.4),
      at(-13, 8.4),
      at(2, 10),
      at(15, 7),
      at(26, 2.6),
      at(32, -1),
      at(16, -3.4),
      at(-14, -3.4),
    ],
    SAND.base,
    SAND.ink,
    1.5 * s.u,
  );
  g.fillStyle(SAND.lit).fillPoints(
    [
      at(4, 9.6),
      at(15, 6.6),
      at(25, 2.4),
      at(30, -0.4),
      at(17, 1.6),
      at(8, 5.6),
    ],
    true,
  );
  g.fillStyle(SAND.shade).fillPoints(
    [
      at(-30, -0.8),
      at(-25, 3),
      at(-13, 7.8),
      at(-9, 4),
      at(-15, 0),
      at(-14, -2.8),
    ],
    true,
  );
  palm(g, s, { x: x - 2, y: y - 8 }, 1, t, plain);
  if (!plain) palm(g, s, { x: x - 15, y: y - 6 }, -0.52, t + 1, plain);
}
/** A palm, `size` big, leaning to the side of its sign. */
function palm(
  g: G,
  s: Stage,
  foot: Pt,
  size: number,
  t: number,
  plain: boolean,
) {
  const big = Math.abs(size),
    way = Math.sign(size),
    sway = 1.3 * Math.sin(t * 1.9),
    trunk = [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      x: foot.x + way * big * (17 * f ** 1.7 + sway * f * f),
      y: foot.y - big * 56 * f,
    })),
    crown = trunk[4],
    stem = trunk.map(s.at);
  solidShape(
    g,
    limb(stem, (f) => mix(3.4, 1.9, f) * big * s.u, 10),
    PALM.trunk,
    PALM.ink,
    1.4 * s.u,
  );
  g.lineStyle(1.1 * big * s.u, PALM.lit, 0.9).strokePoints(
    trunk.map((p, i) => s.at({ x: p.x + mix(1.9, 0.9, i / 4) * big, y: p.y })),
  );
  if (!plain)
    for (let i = 1; i < 7; i++) {
      const f = i / 7,
        c = {
          x: foot.x + way * big * (17 * f ** 1.7 + sway * f * f),
          y: foot.y - big * 56 * f,
        },
        w = mix(3, 1.9, f) * big;
      g.lineStyle(0.9 * s.u, PALM.ink, 0.6).strokePoints([
        s.at({ x: c.x - w, y: c.y - 0.6 }),
        s.at({ x: c.x + w, y: c.y + 0.8 }),
      ]);
    }
  // Fronds: long arched blades with a notched lower edge.
  const fronds: [number, number][] = [
    [-2.75, 27],
    [-0.4, 27],
    [-2.2, 28],
    [-0.95, 28],
    [2.95, 22],
    [0.25, 22],
    [-1.6, 21],
  ];
  for (const [i, [a, long]] of fronds.entries()) {
    const c = Math.cos(a),
      d = Math.sin(a),
      tip = (f: number, off: number): Pt => ({
        x: crown.x + big * (c * long * f + (d * off) / 3 + sway * 0.8 * f),
        y: crown.y + big * (d * long * f * 0.8 + 17 * f * f + off),
      }),
      n = plain ? 5 : 8,
      upper = Array.from({ length: n + 1 }, (_, j) =>
        tip(j / n, -2.6 * Math.sin(Math.PI * (j / n) ** 0.8)),
      ),
      lower = Array.from({ length: 2 * n - 1 }, (_, j) => {
        const f = 1 - (j + 1) / (2 * n);
        return tip(f, (j % 2 ? 1.2 : 5.4) * Math.sin(Math.PI * f) ** 0.6);
      });
    solidShape(
      g,
      [...upper, ...lower].map(s.at),
      i % 2 ? PALM.base : PALM.shade,
      PALM.ink,
      1.3 * s.u,
    );
    // The side toward the sun catches it.
    if (c > 0 || i > 5)
      g.lineStyle(1.3 * big * s.u, PALM.lit, 0.95).strokePoints(
        upper.slice(1, -1).map(s.at),
      );
  }
  for (const [dx, dy] of [
    [-2.4, 2.4],
    [2.2, 3],
  ]) {
    const p = s.at({ x: crown.x + dx * big, y: crown.y + dy * big });
    disc(g.fillStyle(PALM.ink), p.x, p.y, 3 * big * s.u);
    disc(g.fillStyle(PALM.trunk), p.x, p.y, 2 * big * s.u);
  }
}

/** The first star, over the palm: it swells in and breathes. */
function star(g: G, s: Stage, t: number) {
  const k = easeOut(span(t, 1.7, 2.05));
  if (k <= 0) return;
  const p = s.at({ x: -104, y: -108 }),
    r = 6.4 * k * (1 + 0.07 * Math.sin(t * 6));
  for (const by of [2.6, 1.8, 1.2])
    disc(g.fillStyle(0xffe9b8, 0.13 * k), p.x, p.y, r * by * s.u);
  const ray = (long: number, thin: number, turn: number) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = turn + (i / 8) * Math.PI * 2,
        q = (i % 2 ? thin : long) * r * s.u;
      return { x: p.x + Math.cos(a) * q, y: p.y + Math.sin(a) * q };
    });
  g.fillStyle(0xffd98a, k).fillPoints(ray(1.35, 0.32, 0), true);
  g.fillStyle(0xffffff, k).fillPoints(ray(1, 0.2, 0), true);
}

export const SEA_SUNSET: DrawnVictory = {
  length: LENGTH,
  still: 1.15,
  reach: { w: 300, h: 190, feet: 0.7 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      here = smoothstep(0, 0.42, t) * (1 - smoothstep(2.45, LENGTH, t)),
      g = faded(under, here),
      down = smoothstep(0, 1, span(t, 0.3, 2.25)),
      k = span(t, 0.7, 2.4),
      // A court tilts far more than a menu's floor; so deep, the sea would
      // read as a bowl.
      deep = 62 * Math.min(1.05, Math.max(0.6, flat / BATTLE_GROUND_FLAT));
    sky(g, s, k, plain);
    if (!plain) clouds(g, s, t, k);
    sun(g, s, down, k, plain);
    sea(g, s, t, k, deep, plain);
    path(g, s, t, k, deep, 1 - smoothstep(0.8, 1, down) * 0.75, plain);
    boat(g, s, t);
    islet(g, s, t, plain);
    star(g, s, t);
  },
};
