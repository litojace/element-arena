import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { hash, mix, pop, span } from "../fx-timing";
import { seasonLook } from "./season";
import {
  cutStar,
  disc,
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
const COAL = { ink: 0x241722, shade: 0x3a2636, base: 0x5a3b4c, lit: 0x8a5f68 };
/** The line it stands on, behind the feet. */
const BACK = -12;

/** A feather from its root: which way, how long, how wide. */
interface Feather {
  root: Pt;
  turn: number;
  long: number;
  wide: number;
  hot: number;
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
    mixColour(FIRE.deep, FIRE.base, f.hot),
    INK,
    1.5 * s.u,
    a,
  );
  // The half toward the light, and the quill, burning at its tip.
  g.fillStyle(mixColour(FIRE.base, FIRE.lit, f.hot), a).fillPoints(
    [at(0, 0), ...side(-0.82).slice(1, 4), at(0.96, 0)],
    true,
  );
  if (plain) return;
  g.fillStyle(mixColour(FIRE.lit, FIRE.core, f.hot), a).fillPoints(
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
        hot: mix(0.12, 0.62, k),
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
        hot: mix(0.75, 1, k),
      },
      a,
      true,
    );
  }
  const bone = [shoulder, elbow, wrist].map(s.at);
  for (const [w, colour] of [
    [10, INK],
    [6.8, FIRE.lit],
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
        hot: 1,
      },
      a,
      false,
    );
  }
}

/** The long tail: three plumes along the floor to the right, an eye on each. */
function tail(g: G, s: Stage, rise: number, t: number, a: number) {
  [
    { to: { x: 112, y: -5 }, lift: 26 },
    { to: { x: 94, y: 5 }, lift: 12 },
    { to: { x: 118, y: -22 }, lift: 34 },
  ].forEach(({ to, lift }, i) => {
    const on = (k: number): Pt => ({
        x: mix(8, to.x * mix(0.5, 1, rise), k),
        y:
          mix(-30 * rise, to.y, k) -
          lift * rise * Math.sin(k * Math.PI) * 0.8 +
          2 * k * Math.sin(t * 2.6 + i * 2),
      }),
      half = (k: number) => 2 + 3.4 * k,
      edge = (way: number) =>
        Array.from({ length: 9 }, (_, j) => {
          const k = j / 8,
            p = on(k);
          return s.at({ x: p.x, y: p.y + way * half(k) });
        });
    solidShape(
      g,
      [...edge(-1), ...edge(1).reverse()],
      FIRE.base,
      INK,
      1.6 * s.u,
      a,
    );
    g.fillStyle(FIRE.lit, a).fillPoints(
      [...edge(-1), ...edge(-0.1).reverse()],
      true,
    );
    const eye = s.at(on(1)),
      turn = Math.atan2(to.y - on(0.8).y, to.x - on(0.8).x),
      drop = (r: number) =>
        Array.from({ length: 12 }, (_, j) => {
          const b = (j / 12) * TAU,
            l = r * (1 + 0.45 * Math.max(0, Math.cos(b)) ** 3),
            px = Math.cos(b) * l * 1.25,
            py = Math.sin(b) * r * 0.78;
          return {
            x: eye.x + (px * Math.cos(turn) - py * Math.sin(turn)) * s.u,
            y: eye.y + (px * Math.sin(turn) + py * Math.cos(turn)) * s.u,
          };
        });
    solidShape(g, drop(10), FIRE.base, INK, 1.6 * s.u, a);
    g.fillStyle(FIRE.core, a).fillPoints(drop(6.6), true);
    g.fillStyle(FIRE.deep, a).fillPoints(drop(3.6), true);
  });
}

/** Neck and head: out from behind the winner's side, looking the way it leans. */
function head(g: G, s: Stage, rise: number, t: number, a: number) {
  const nod = 1.6 * Math.sin(t * 2.4),
    top = { x: mix(-14, -58, rise), y: mix(-40, -88, rise) + nod },
    neck = [
      { x: -4, y: -36 },
      { x: -24, y: -46 },
      { x: mix(-20, -46, rise), y: mix(-44, -62, rise) },
      top,
    ],
    on = (k: number): Pt => {
      const [p, q, r, o] = neck,
        m = 1 - k,
        w = [m ** 3, 3 * m * m * k, 3 * m * k * k, k ** 3];
      return {
        x: p.x * w[0] + q.x * w[1] + r.x * w[2] + o.x * w[3],
        y: p.y * w[0] + q.y * w[1] + r.y * w[2] + o.y * w[3],
      };
    };
  // Its crest streams back over the wing behind it.
  for (let i = 0; i < 3; i++)
    feather(
      g,
      s,
      {
        root: { x: top.x + 3, y: top.y - 7 },
        turn: -1.35 + i * 0.52 + 0.07 * Math.sin(t * 6 + i),
        long: [20, 25, 21][i],
        wide: 3.9,
        hot: 1 - i * 0.2,
      },
      a,
      false,
    );
  for (const [w, colour, off] of [
    [1.7, INK, 0],
    [0, FIRE.base, 0],
    [-3.4, FIRE.lit, -2.2],
  ])
    for (let i = 0; i <= 10; i++) {
      const p = s.at(on(i / 10));
      disc(
        g.fillStyle(colour, a),
        p.x + off * s.u,
        p.y - 0.6 * Math.abs(off) * s.u,
        (mix(12, 7.6, i / 10) + w) * s.u,
      );
    }
  const h = (x: number, y: number) => s.at({ x: top.x + x, y: top.y + y }),
    c = h(-1, 0);
  // The beak first, then the round of the head over its root.
  solidShape(
    g,
    [h(-9, -5), h(-19, -3), h(-25, 3), h(-17, 3.4), h(-9, 5)],
    0xffd76a,
    INK,
    1.6 * s.u,
    a,
  );
  g.fillStyle(0xc7772a, a).fillPoints(
    [h(-9, 1), h(-25, 3), h(-17, 3.4), h(-9, 5)],
    true,
  );
  disc(g.fillStyle(INK, a), c.x, c.y, 13 * s.u);
  disc(g.fillStyle(FIRE.base, a), c.x, c.y, 11.3 * s.u);
  disc(g.fillStyle(FIRE.lit, a), c.x - 1.4 * s.u, c.y - 1.6 * s.u, 9 * s.u);
  const cheek = h(-4, 3.6);
  disc(g.fillStyle(FIRE.white, a), cheek.x, cheek.y, 5.4 * s.u);
  const eye = h(-4.4, -2);
  disc(g.fillStyle(INK, a), eye.x, eye.y, 3.5 * s.u);
  disc(
    g.fillStyle(0xffffff, a),
    eye.x - 1.1 * s.u,
    eye.y - 1.3 * s.u,
    1.35 * s.u,
  );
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
      tail(under, from, Math.min(1, rise), t, solid);
      wing(under, from, 1, open, beat, t, solid, plain);
      wing(under, from, -1, open, beat, t, solid, plain);
      const chest = from.at({ x: 0, y: -42 });
      disc(under.fillStyle(INK, solid), chest.x, chest.y, 30 * s.u);
      disc(under.fillStyle(FIRE.base, solid), chest.x, chest.y, 28 * s.u);
      head(under, from, Math.min(1, rise), t, solid);
    }
    nest(under, s, t, pop(span(t, 0, 0.22)), a);
    sparks(under, s, t, a, plain);
  },
};
