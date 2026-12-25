import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { hash, mix, pop, span } from "../fx-timing";
import { seasonLook } from "./season";
import {
  curveAt,
  cutStar,
  disc,
  roundOff,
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
 * Ember Festival finale (a season's finale): the season's stars fall into a
 * nest of coals behind the winner, and a firebird stands up out of it. Its
 * neck curves out past the winner's side, so its head is seen, and its wings
 * open wide, feather over feather.
 *
 * Seconds: stars 0–0.32, it rises 0.2–0.5, wings open 0.32–0.66, two slow
 * beats, wings fold 2.25–2.6 as it sinks into the coals, gone by 3.
 */
const LENGTH = 3;
const LOOK = seasonLook("ember");

const INK = 0x4a1420;
const FIRE = {
  deep: 0xb3261c,
  base: LOOK.hot,
  lit: 0xffa02e,
  core: LOOK.core,
  white: 0xfff3c4,
};
/** Head and neck: gold, so they stand out from the wing behind them. */
const GOLD = {
  shade: 0xe58a25,
  base: 0xffc548,
  lit: 0xffe9a0,
  beak: 0xfff3d2,
  horn: 0xd9a45c,
  stripe: 0xc93a22,
};
/** A feather's tones: its shaded half, the half toward the light, its tip. */
interface Tones {
  shade: number;
  base: number;
  tip: number;
}
/** Wings: deep red at the root of the wing, orange toward its end. */
const WING = {
  inner: { shade: 0x7c1420, base: 0xb3261c, tip: 0xf0641e },
  outer: { shade: 0xa81f1e, base: 0xe2451c, tip: 0xffb63c },
};
const CREST: Tones = { shade: 0xe0701f, base: 0xffa02e, tip: 0xffe58a };
const between = (a: Tones, b: Tones, k: number): Tones => ({
  shade: mixColour(a.shade, b.shade, k),
  base: mixColour(a.base, b.base, k),
  tip: mixColour(a.tip, b.tip, k),
});
const COAL = { ink: 0x241722, shade: 0x3a2636, base: 0x5a3b4c, lit: 0x8a5f68 };
/** The line it stands on, behind the feet. */
const BACK = -12;

/** A feather from its root: which way, how long, how wide. */
interface Feather {
  root: Pt;
  turn: number;
  long: number;
  wide: number;
  tones: Tones;
}
/** Its outline: a slim root, widest past the middle, a pointed tip. */
const BLADE = [
  [0, 0.25],
  [0.3, 0.72],
  [0.62, 1],
  [0.85, 0.7],
  [1, 0],
] as const;
function feather(g: G, s: Stage, f: Feather, a: number, plain: boolean) {
  const c = Math.cos(f.turn),
    n = Math.sin(f.turn),
    at = (along: number, across: number) =>
      s.at({
        x: f.root.x + c * along * f.long - n * across * f.wide,
        y: f.root.y + n * along * f.long + c * across * f.wide,
      }),
    side = (k: number) => BLADE.map(([l, w]) => at(l, w * k));
  solidShape(
    g,
    [...side(1), ...side(-1).reverse()],
    f.tones.shade,
    INK,
    1.5 * s.u,
    a,
  );
  // The half toward the light, and the quill, burning at its tip.
  g.fillStyle(f.tones.base, a).fillPoints(
    [at(0, 0), ...side(-0.82).slice(1, 4), at(0.96, 0)],
    true,
  );
  if (plain) return;
  g.fillStyle(f.tones.tip, a).fillPoints(
    [at(0.52, 0), at(0.72, 0.42), at(0.98, 0), at(0.72, -0.42)],
    true,
  );
}

/** A wing's bones at `open` (0 folded, 1 wide) and `beat` (its wrist's rise). */
function wingBones(way: number, open: number, beat: number) {
  const shoulder = { x: way * 13, y: -58 },
    elbow = {
      x: way * mix(20, 46, open),
      y: mix(-46, -78 - beat * 0.5, open),
    },
    wrist = {
      x: way * mix(22, 78, open),
      y: mix(-60, -106 - beat, open),
    };
  return { shoulder, elbow, wrist };
}
/** One wing: long feathers behind, short ones over them, its lit arm on top. */
function wing(
  g: G,
  s: Stage,
  way: number,
  open: number,
  beat: number,
  t: number,
  a: number,
  plain: boolean,
) {
  const { shoulder, elbow, wrist } = wingBones(way, open, beat),
    flip = (turn: number) => (way > 0 ? turn : Math.PI - turn),
    flutter = (i: number) => 0.035 * Math.sin(t * 7 + i * 1.3);
  /** `k` of the way along the arm, from the shoulder. */
  const arm = (k: number): Pt =>
    k < 0.5
      ? {
          x: mix(shoulder.x, elbow.x, k * 2),
          y: mix(shoulder.y, elbow.y, k * 2),
        }
      : {
          x: mix(elbow.x, wrist.x, k * 2 - 1),
          y: mix(elbow.y, wrist.y, k * 2 - 1),
        };
  // From near the body out to the wrist's own fan, the tip's drawn last.
  const long = plain ? 7 : 10;
  for (let i = 0; i < long; i++) {
    const k = i / (long - 1),
      root = arm(Math.min(1, 0.16 + k * 1.1));
    feather(
      g,
      s,
      {
        root,
        turn:
          flip(mix(1.62, mix(1.5, -0.62, k ** 1.5), open)) + way * flutter(i),
        long: mix(34, 46, Math.sin(k * 2.1)) * mix(0.7, 1, open),
        wide: 6.6,
        tones: between(WING.inner, WING.outer, k),
      },
      a,
      plain,
    );
  }
  const short = plain ? 4 : 7;
  for (let i = 0; i < short; i++) {
    const k = i / (short - 1);
    feather(
      g,
      s,
      {
        root: arm(0.12 + k * 0.86),
        turn: flip(mix(1.7, mix(1.45, 0.1, k ** 1.4), open)),
        long: mix(20, 25, k) * mix(0.7, 1, open),
        wide: 5.6,
        tones: between(WING.inner, WING.outer, 0.25 + 0.6 * k),
      },
      a,
      true,
    );
  }
  const bone = [shoulder, elbow, wrist].map(s.at);
  for (const [w, colour] of [
    [10, INK],
    [6.8, WING.outer.base],
  ] as const)
    for (const [i, p] of bone.entries()) {
      if (i)
        g.lineStyle(w * s.u, colour, a).lineBetween(
          bone[i - 1].x,
          bone[i - 1].y,
          p.x,
          p.y,
        );
      disc(g.fillStyle(colour, a), p.x, p.y, (w / 2) * s.u);
    }
  // Small bright feathers lie along the arm, tip over root, wrist first.
  const small = plain ? 4 : 7;
  for (let i = small - 1; i >= 0; i--) {
    const k = (i + 0.2) / small,
      p = arm(k),
      q = arm(Math.min(1, k + 0.08));
    feather(
      g,
      s,
      {
        root: { x: p.x, y: p.y + 1 },
        turn: Math.atan2(q.y - p.y, q.x - p.x) + way * 0.34,
        long: mix(23, 17, k) * mix(0.7, 1, open),
        wide: mix(6.4, 4.6, k),
        tones: between(WING.inner, WING.outer, 0.45 + 0.55 * k),
      },
      a,
      false,
    );
  }
}

/**
 * The long tail: three plumes that spring full from its back, taper as they
 * sweep to the right, and curl up at the end round a small eye.
 */
const PLUMES: { line: Pt[]; full: number }[] = [
  {
    line: [
      { x: 6, y: -44 },
      { x: 44, y: -52 },
      { x: 84, y: -34 },
      { x: 110, y: -20 },
      { x: 124, y: -34 },
    ],
    full: 10,
  },
  {
    line: [
      { x: 6, y: -34 },
      { x: 42, y: -36 },
      { x: 76, y: -14 },
      { x: 100, y: -3 },
      { x: 117, y: -9 },
    ],
    full: 11,
  },
  {
    line: [
      { x: 4, y: -26 },
      { x: 34, y: -24 },
      { x: 60, y: -2 },
      { x: 80, y: 8 },
      { x: 97, y: 5 },
    ],
    full: 10,
  },
];
function tail(
  g: G,
  s: Stage,
  rise: number,
  t: number,
  a: number,
  plain: boolean,
) {
  PLUMES.forEach(({ line, full }, i) => {
    const n = plain ? 8 : 14,
      long = mix(0.5, 1, rise),
      pts = line.map((p, j) => ({
        x: p.x * long,
        y: p.y + j * 0.7 * Math.sin(t * 2.6 + i * 2 - j * 0.5),
      })),
      // Full where it springs from the back, slim before the eye.
      half = (k: number) => full * (1 - k) ** 1.15 + 1.9,
      strip = (from: number, to: number) => {
        const edge = (v: number) =>
          Array.from({ length: n + 1 }, (_, j) => {
            const k = j / n,
              p = curveAt(pts, k),
              q = curveAt(pts, Math.min(1, k + 0.02)),
              b = curveAt(pts, Math.max(0, k - 0.02)),
              l = Math.hypot(q.x - b.x, q.y - b.y) || 1,
              d = half(k) * v;
            return s.at({
              x: p.x + ((q.y - b.y) / l) * d,
              y: p.y - ((q.x - b.x) / l) * d,
            });
          });
        return [...edge(from), ...edge(to).reverse()];
      };
    solidShape(g, strip(1, -1), WING.inner.base, INK, 1.6 * s.u, a);
    g.fillStyle(WING.outer.base, a).fillPoints(strip(1, -0.35), true);
    g.fillStyle(FIRE.lit, a).fillPoints(strip(0.92, 0.3), true);
    const end = curveAt(pts, 1),
      near = curveAt(pts, 0.93),
      turn = Math.atan2(end.y - near.y, end.x - near.x),
      // A flame-shaped eye: round at its foot, drawn out to a point.
      drop = (r: number, on = 0) =>
        Array.from({ length: plain ? 10 : 16 }, (_, j, m = plain ? 10 : 16) => {
          const b = (j / m) * TAU,
            u = Math.cos(b) * r * (Math.cos(b) > 0 ? 1.75 : 0.95) + on,
            v = Math.sin(b) * r * 0.82 * (1 - 0.35 * Math.max(0, Math.cos(b)));
          return s.at({
            x: end.x + u * Math.cos(turn) - v * Math.sin(turn),
            y: end.y + u * Math.sin(turn) + v * Math.cos(turn),
          });
        });
    solidShape(g, drop(7.6), FIRE.lit, INK, 1.6 * s.u, a);
    g.fillStyle(FIRE.white, a).fillPoints(drop(4.9), true);
    g.fillStyle(FIRE.deep, a).fillPoints(drop(2.6), true);
  });
}

/**
 * Neck and head: out from behind the winner's side in a slim S, the head
 * held up and calm, looking the way it leans.
 */
function head(
  g: G,
  s: Stage,
  rise: number,
  t: number,
  a: number,
  plain: boolean,
) {
  const nod = 1.4 * Math.sin(t * 2.4),
    top = { x: mix(-16, -61, rise), y: mix(-40, -85, rise) + nod },
    neck = [
      { x: 0, y: -34 },
      { x: mix(-14, -34, rise), y: -36 },
      { x: mix(-20, -53, rise), y: mix(-40, -49, rise) },
      { x: mix(-14, -48, rise), y: mix(-42, -68, rise) + nod * 0.4 },
      top,
    ],
    half = (k: number) => mix(12, 5.2, smoothstep(0, 0.8, k)),
    n = plain ? 9 : 18,
    skin = (from: number, to: number) => {
      // `from` and `to` across it: -1 its throat, 1 its nape.
      const mid = (v: number, w: number) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const k = i / n,
            p = curveAt(neck, k),
            q = curveAt(neck, Math.min(1, k + 0.02)),
            b = curveAt(neck, Math.max(0, k - 0.02)),
            l = Math.hypot(q.x - b.x, q.y - b.y) || 1,
            d = half(k) * v * w;
          return s.at({
            x: p.x - ((q.y - b.y) / l) * d,
            y: p.y + ((q.x - b.x) / l) * d,
          });
        });
      return [...mid(from, 1), ...mid(to, 1).reverse()];
    },
    size = 1.16,
    h = (x: number, y: number) =>
      s.at({ x: top.x + x * size, y: top.y + y * size });
  // A crest of long feathers, swept back from its crown.
  const crest = plain ? 3 : 4;
  for (let i = 0; i < crest; i++) {
    const k = i / (crest - 1);
    feather(
      g,
      s,
      {
        root: { x: top.x + 4, y: top.y - 5 + 4 * k },
        turn: mix(-0.7, 0.24, k) + 0.05 * Math.sin(t * 5 + i),
        long: mix(27, 23, k),
        wide: 3.4,
        tones: CREST,
      },
      a,
      plain,
    );
  }
  solidShape(g, skin(1, -1), GOLD.base, INK, 1.7 * s.u, a);
  g.fillStyle(GOLD.shade, a).fillPoints(skin(1, 0.3), true);
  g.fillStyle(GOLD.lit, a).fillPoints(skin(-0.35, -0.9), true);
  // The beak first, slim and a little hooked, then the head over its root.
  solidShape(
    g,
    roundOff(
      [h(-6, -4.5), h(-14, -4), h(-21, 0), h(-23, 5), h(-17, 3), h(-6, 4)],
      3,
    ),
    GOLD.beak,
    INK,
    1.5 * s.u,
    a,
  );
  g.fillStyle(GOLD.horn, a).fillPoints(
    [h(-6, 1), h(-15, 0.6), h(-22, 4), h(-17, 3), h(-6, 4)],
    true,
  );
  const skull = [
    h(-9, -4),
    h(-4, -9),
    h(3, -9.4),
    h(9, -5),
    h(9.5, 1),
    h(5, 6.5),
    h(-2, 7),
    h(-8.5, 3.5),
  ];
  solidShape(g, roundOff(skull, plain ? 2 : 4), GOLD.base, INK, 1.7 * s.u, a);
  g.fillStyle(GOLD.lit, a).fillPoints(
    roundOff(
      [h(-8, -3.6), h(-3.6, -8), h(2.6, -8.2), h(3, -4.4), h(-3, -4)],
      3,
    ),
    true,
  );
  // A red stripe runs back from the beak through a calm, half-shut eye.
  g.fillStyle(GOLD.stripe, a).fillPoints(
    roundOff(
      [h(-8.4, -2), h(-2.6, -4.8), h(4, -3), h(11.5, 2.6), h(3, 1.4), h(-4, 1)],
      3,
    ),
    true,
  );
  g.fillStyle(INK, a).fillPoints(
    roundOff([h(-6.4, -1.5), h(-2, -3.6), h(4.2, -0.2), h(-1.6, 0.7)], 3),
    true,
  );
  const glint = h(-2.2, -1.9);
  disc(g.fillStyle(0xffffff, a), glint.x, glint.y, 1.1 * s.u);
}

/** Its breast: full in front, drawn in toward the tail. */
const BREAST: Pt[] = [
  { x: -27, y: -40 },
  { x: -19, y: -62 },
  { x: 0, y: -71 },
  { x: 19, y: -65 },
  { x: 30, y: -47 },
  { x: 28, y: -26 },
  { x: 12, y: -13 },
  { x: -12, y: -13 },
  { x: -25, y: -24 },
];
function breast(g: G, s: Stage, a: number) {
  const shape = (k: number, x = 0, y = 0) =>
    roundOff(
      BREAST.map((p) => s.at({ x: p.x * k + x, y: -42 + (p.y + 42) * k + y })),
      4,
    );
  solidShape(g, shape(1), WING.inner.base, INK, 2 * s.u, a);
  g.fillStyle(WING.outer.base, a).fillPoints(shape(0.86, -2, -2), true);
}
/**
 * The ruff where the gold neck leaves the breast: feathers fanned out over
 * its end, from one point behind it, the longer ones under the shorter.
 */
const RUFF = {
  from: { x: 9, y: -34 },
  /** How far from that point a row starts, how long it is, and how far it
   *  turns down over the throat (clear of the coals) and up to the nape. */
  rows: [
    {
      count: 7,
      off: 9,
      long: 28,
      wide: 5.8,
      turns: [-0.5, 1.1],
      tones: WING.outer,
    },
    {
      count: 6,
      off: 6,
      long: 21,
      wide: 5.4,
      turns: [-0.4, 1],
      tones: WING.inner,
    },
  ],
};
function ruff(g: G, s: Stage, t: number, a: number, plain: boolean) {
  for (const {
    count,
    off,
    long,
    wide,
    turns: [low, high],
    tones,
  } of RUFF.rows) {
    // Its throat and its nape first, the middle one over them all.
    const turns = Array.from({ length: count }, (_, i) =>
      mix(low, high, i / (count - 1)),
    ).sort((p, q) => Math.abs(q) - Math.abs(p));
    for (const [i, lean] of turns.entries()) {
      const turn = Math.PI + lean + 0.03 * Math.sin(t * 5 + i * 1.7);
      feather(
        g,
        s,
        {
          root: {
            x: RUFF.from.x + Math.cos(turn) * off,
            y: RUFF.from.y + Math.sin(turn) * off,
          },
          turn,
          long: long * (1 - 0.18 * Math.abs(lean)),
          wide,
          tones,
        },
        a,
        plain,
      );
    }
  }
  // They grow out from under the breast's own down.
  const down = s.at({ x: RUFF.from.x + 1, y: RUFF.from.y });
  disc(g.fillStyle(WING.outer.base, a), down.x, down.y, 9.5 * s.u);
}

/** Its nest: coals heaped on the floor, their upper faces glowing. */
const COALS = Array.from({ length: 13 }, (_, i) => ({
  x: mix(-64, 64, i / 12) + 5 * (hash(i) - 0.5),
  y: BACK + 5 - 7 * Math.sin((i / 12) * Math.PI) + 6 * (i % 2),
  r: mix(8.5, 12.5, hash(i + 7)),
}));
function nest(g: G, s: Stage, t: number, up: number, a: number) {
  const hot = smoothstep(0.08, 0.35, t) * (1 - 0.8 * smoothstep(2.5, 2.95, t));
  for (const [i, o] of COALS.entries()) {
    const r = o.r * up,
      at = (b: number, k = 1): Pt => {
        const rough = 0.84 + 0.24 * hash(i * 7 + Math.round((b / TAU) * 7));
        return s.at({
          x: o.x + Math.cos(b) * r * rough * k,
          y: o.y + Math.sin(b) * r * 0.78 * rough * k,
        });
      },
      all = Array.from({ length: 7 }, (_, j) => at((j / 7) * TAU));
    solidShape(g, all, COAL.base, COAL.ink, 1.6 * s.u, a);
    g.fillStyle(COAL.shade, a).fillPoints(
      [all[0], all[1], all[2], all[3], s.at({ x: o.x, y: o.y + r * 0.2 })],
      true,
    );
    g.fillStyle(mixColour(COAL.lit, i % 3 ? FIRE.base : FIRE.core, hot), a);
    g.fillPoints(
      [
        all[4],
        all[5],
        all[6],
        s.at({ x: o.x + r * 0.2, y: o.y - r * 0.14 }),
        s.at({ x: o.x - r * 0.34, y: o.y - r * 0.1 }),
      ],
      true,
    );
  }
}

/** Stars into the nest; later, sparks off it and off the wings' tips. */
function starfall(g: G, s: Stage, t: number) {
  for (let i = 0; i < 6; i++) {
    const k = span(t, i * 0.035, i * 0.035 + 0.2);
    if (k <= 0 || k >= 1) continue;
    const a = Math.min(1, k * 4, (1 - k) * 9),
      h = 116 * (1 - k * k),
      p = s.at({ x: (i - 2.5) * 21 + h * 0.2, y: BACK - 6 - h });
    g.fillStyle(FIRE.base, 0.7 * a).fillTriangle(
      p.x - 4 * s.u,
      p.y - 2 * s.u,
      p.x + 4 * s.u,
      p.y + 1 * s.u,
      p.x + 6 * s.u,
      p.y - 28 * s.u,
    );
    cutStar(g, p.x, p.y, 9 * s.u, LOOK.star, a);
  }
}
function sparks(g: G, s: Stage, t: number, a: number, plain: boolean) {
  for (let i = 0; i < (plain ? 6 : 16); i++) {
    const from = 0.35 + hash(i) * 1.7,
      k = span(t, from, from + 0.8);
    if (k <= 0 || k >= 1) continue;
    const x = mix(-118, 118, hash(i + 40)) + 7 * Math.sin(k * 6 + i),
      y = mix(-20, -84, hash(i + 60)) - 44 * k,
      p = s.at({ x, y: Math.max(-158, y) }),
      r = mix(1.5, 2.7, hash(i + 80)) * (1 - 0.5 * k) * s.u,
      show = a * Math.min(1, k * 6, (1 - k) * 3);
    g.fillStyle(i % 3 ? FIRE.base : FIRE.core, show).fillTriangle(
      p.x - r,
      p.y,
      p.x + r,
      p.y,
      p.x - 1.5 * r * Math.sin(k * 6 + i),
      p.y - 5 * r,
    );
  }
}

export const FIREBIRD: DrawnVictory = {
  length: LENGTH,
  still: 0.72,
  reach: { w: 280, h: 214, feet: 0.665 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      stay = 1 - smoothstep(2.55, LENGTH, t),
      a = Math.min(1, t * 9) * stay,
      down = smoothstep(2.25, 2.75, t),
      rise = pop(span(t, 0.2, 0.5)) * (1 - down),
      open = pop(span(t, 0.32, 0.66)) * (1 - smoothstep(2.2, 2.6, t)),
      beat = 9 * Math.sin(Math.max(0, t - 0.66) * 4.2),
      steps = plain ? 4 : 9;
    if (a <= 0) return;
    softPool(
      under,
      s,
      { x: 0, y: BACK + 8, w: 176, flat },
      INK,
      0.5 * a,
      steps,
    );
    softPool(
      under,
      s,
      { x: 0, y: 0, w: mix(120, 244, Math.max(0, open)), flat },
      FIRE.base,
      0.5 * a * smoothstep(0.05, 0.4, t) * (1 - 0.7 * down),
      steps,
    );
    starfall(under, s, t);
    if (rise > 0.02) {
      // It stands up out of the coals: all of it grows from their line.
      const from: Stage = {
          ...s,
          at: (p) =>
            s.at({
              x: p.x * mix(0.4, 1, Math.min(1, rise)),
              y: BACK + (p.y - BACK) * rise,
            }),
        },
        solid = a * Math.min(1, rise * 5);
      tail(under, from, Math.min(1, rise), t, solid, plain);
      wing(under, from, 1, open, beat, t, solid, plain);
      wing(under, from, -1, open, beat, t, solid, plain);
      breast(under, from, solid);
      head(under, from, Math.min(1, rise), t, solid, plain);
      ruff(under, from, t, solid, plain);
    }
    nest(under, s, t, pop(span(t, 0, 0.22)), a);
    sparks(under, s, t, a, plain);
  },
};
