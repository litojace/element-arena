import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor } from "./pens";
import {
  contactShadow,
  disc,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Sandcastle (Seaside): a castle of wet sand stands up behind the fighter,
 * two bucket towers, a wall with a gate, shells and a paper flag. Cracks run
 * up it, it slumps into heaps with the fighter free in front, and a thin
 * wave runs in over the floor and takes the sand away.
 *
 * Seconds: up at 0.32, cracks 0.45–0.7, falling 0.68–1.15, the wave in
 * 1.25–1.7 and out by 2.3.
 */
const LENGTH = 2.35;
/** Drawn a little larger than it shows, to keep to a Rare's room. */
const SIZE = 0.91;

const SAND = {
  ink: 0x7a4a1e,
  shade: 0xc98d4b,
  base: 0xf0c37c,
  lit: 0xfff0c9,
  wet: 0xa87038,
};
const SEA = { deep: 0x3fb9cf, base: 0x8fe4e6, foam: 0xffffff, ink: 0x1d7f98 };
const FLAG = { ink: 0x6b1420, base: 0xff5a4f, shade: 0xc8323c, pole: 0x9a6a3a };
const SHELL = { ink: 0x8a3a52, base: 0xffb3c0, lit: 0xffe9ec };
const LINE = -4;

/** A tower: where, half its width at the foot and the top, its height. */
interface Tower {
  x: number;
  foot: number;
  top: number;
  high: number;
  seed: number;
  /** When it starts to go. */
  at: number;
}
const TOWERS: Tower[] = [
  { x: -50, foot: 20, top: 15.5, high: 66, seed: 1, at: 0.68 },
  { x: 50, foot: 20, top: 15.5, high: 60, seed: 5, at: 0.76 },
];
const WALL = { x: 0, foot: 42, top: 40, high: 42, seed: 9, at: 0.72 };

/** How far it has slumped, 0 to 1. */
const slump = (at: number, t: number) => span(t, at, at + 0.42) ** 1.7;

/** Its broken top edge from right to left, `w` half wide at height `up`. */
function broken(
  x: number,
  w: number,
  up: number,
  seed: number,
  rough: number,
): Pt[] {
  return Array.from({ length: 9 }, (_, i) => ({
    x: x + w * (1 - i / 4),
    y: LINE - up + rough * (hash(seed + i * 3) - 0.35) * (i % 8 ? 1 : 0.2),
  }));
}
/** Battlements from right to left over a top `w` half wide. */
function teeth(x: number, w: number, up: number, n: number): Pt[] {
  const step = (2 * w) / (2 * n - 1);
  return Array.from({ length: n }, (_, i) => {
    const r = x + w - 2 * i * step;
    return [
      { x: r, y: LINE - up },
      { x: r, y: LINE - up - 8 },
      { x: r - step, y: LINE - up - 8 },
      { x: r - step, y: LINE - up },
    ];
  }).flat();
}

function mass(
  g: G,
  s: Stage,
  o: Tower,
  down: number,
  n: number,
  plain: boolean,
) {
  const left = 1 - down,
    up = o.high * left,
    // As it slumps its foot spreads.
    foot = o.foot * (1 + 0.32 * down),
    top = mix(o.top, o.foot * 1.05, down),
    crown =
      down > 0.02
        ? broken(o.x, top, up, o.seed, 5 + 13 * Math.sin(Math.PI * down))
        : teeth(o.x, o.top + 1.5, o.high, n),
    /** Across it at a height: -1 its left side, 1 its right. */
    p = (f: number, h: number): Pt => ({
      x: o.x + f * mix(foot, top, h),
      y: LINE - up * h,
    }),
    round = Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI - (i / 6) * Math.PI;
      return { x: o.x + Math.cos(a) * foot, y: LINE + Math.sin(a) * 4.5 };
    });
  if (up < 1) return;
  solidShape(g, [...crown, ...round].map(s.at), SAND.base, SAND.ink, 1.9 * s.u);
  // Round: lit at its left, in shade at its right, below any broken edge.
  const lip = down > 0.02 ? 0.66 : 0.94;
  const strip = (a: number, b: number, tone: number, alpha = 1) =>
    g
      .fillStyle(tone, alpha)
      .fillPoints(
        [p(a, 0.02), p(a, lip), p(b, lip), p(b, 0.02)].map(s.at),
        true,
      );
  strip(-0.9, -0.55, SAND.lit, 0.85);
  strip(0.34, 0.62, SAND.shade, 0.55);
  strip(0.62, 0.97, SAND.shade);
  if (down <= 0.02) {
    // A course where the bucket's rim stood, and the teeth's own shade.
    g.fillStyle(SAND.shade, 0.8).fillPoints(
      [p(-1, 0.86), p(-1, 0.9), p(1, 0.9), p(1, 0.86)].map(s.at),
      true,
    );
    const step = (2 * o.top + 3) / (2 * n - 1);
    for (let i = 0; i < n; i++) {
      const x = o.x - o.top - 1.5 + 2 * i * step;
      g.fillStyle(SAND.lit).fillPoints(
        [
          { x, y: LINE - o.high - 8 },
          { x: x + step, y: LINE - o.high - 8 },
          { x: x + step, y: LINE - o.high - 5.6 },
          { x, y: LINE - o.high - 5.6 },
        ].map(s.at),
        true,
      );
    }
  }
  if (plain) return;
  // Grains, darker and paler.
  for (let i = 0; i < 12; i++) {
    const q = s.at(
      p(
        mix(-0.85, 0.85, hash(o.seed + i * 5)),
        mix(0.05, 0.9, hash(o.seed + i * 7)),
      ),
    );
    disc(
      g.fillStyle(i % 3 ? SAND.wet : SAND.lit, 0.8),
      q.x,
      q.y,
      mix(0.6, 1.2, hash(i)) * s.u,
    );
  }
}

function details(g: G, s: Stage) {
  // A slit in each tower, the gate behind the fighter, three shells.
  for (const o of TOWERS) {
    const w = 3.2,
      y = LINE - o.high * 0.56;
    g.fillStyle(SAND.ink).fillPoints(
      [
        { x: o.x - w, y: y + 9 },
        { x: o.x - w, y },
        { x: o.x - w * 0.6, y: y - 3.4 },
        { x: o.x, y: y - 4.6 },
        { x: o.x + w * 0.6, y: y - 3.4 },
        { x: o.x + w, y },
        { x: o.x + w, y: y + 9 },
      ].map(s.at),
      true,
    );
  }
  for (const [x, up, r] of [
    [-50, 15, 5.2],
    [50, 15, 5.2],
    [-27, 32, 4],
    [27, 32, 4],
  ]) {
    const fan = Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (1.12 + (0.76 * i) / 8),
        k = i % 2 ? 1 : 0.88;
      return s.at({
        x: x + Math.cos(a) * r * 1.15 * k,
        y: LINE - up + 3 + Math.sin(a) * r * 1.35 * k,
      });
    });
    const hinge = s.at({ x, y: LINE - up + 4 });
    solidShape(g, [hinge, ...fan], SHELL.base, SHELL.ink, 1.2 * s.u);
    g.lineStyle(0.9 * s.u, SHELL.lit);
    for (const i of [2, 4, 6]) g.strokePoints([hinge, fan[i]]);
  }
}

/** Cracks that run up from the foot, forking. */
function cracks(g: G, s: Stage, t: number) {
  const k = span(t, 0.42, 0.7);
  if (k <= 0) return;
  for (const [x, y, way] of [
    [-44, 0, -1],
    [44, 0, 1],
    [-30, 4, 1],
    [32, 2, -1],
    [-58, 6, 1],
  ]) {
    const line = Array.from({ length: 7 }, (_, i) => ({
        x: x + way * (i % 2 ? 5 : 0) + way * i * 0.7,
        y: LINE - y - i * 8.6,
      })),
      n = Math.max(2, Math.ceil(k * 7));
    g.lineStyle(2 * s.u, SAND.ink).strokePoints(line.slice(0, n).map(s.at));
    if (k > 0.6)
      g.lineStyle(1.3 * s.u, SAND.ink).strokePoints(
        [
          line[3],
          { x: line[3].x - way * 6, y: line[3].y - 5 },
          { x: line[3].x - way * 7, y: line[3].y - 11 },
        ].map(s.at),
      );
  }
}

/** The paper flag on the left tower; it topples with it and floats off. */
function flag(g: G, s: Stage, t: number, off: number) {
  const o = TOWERS[0],
    down = slump(o.at, t),
    tip = -0.9 * smoothstep(0, 0.8, down),
    foot = {
      x: o.x - 14 * down,
      y: LINE - 1 - (o.high + 4) * (1 - down) - 5 * down,
    },
    at = (x: number, up: number) =>
      s.at({
        x: foot.x + x * Math.cos(tip) + up * Math.sin(tip),
        y: foot.y + x * Math.sin(tip) - up * Math.cos(tip),
      }),
    wave = (x: number) => 1.7 * Math.sin(t * 11 - x * 0.35) * (x / 18);
  if (off >= 1) return;
  g.lineStyle(3.4 * s.u, FLAG.ink, 1 - off).strokePoints([
    at(0, -3),
    at(0, 25),
  ]);
  g.lineStyle(1.7 * s.u, FLAG.pole, 1 - off).strokePoints([
    at(0, -3),
    at(0, 24.5),
  ]);
  const top = [0, 6, 12, 19].map((x) => at(x, 24.5 - x * 0.28 + wave(x))),
    low = [19, 12, 6, 0].map((x) => at(x, 11 + x * 0.42 + wave(x)));
  solidShape(
    g,
    [...top, ...low.slice(1)],
    FLAG.base,
    FLAG.ink,
    1.5 * s.u,
    1 - off,
  );
  g.fillStyle(FLAG.shade, 1 - off).fillPoints(
    [at(0, 14), at(6, 16 + wave(6)), at(12, 18 + wave(12)), ...low.slice(1)],
    true,
  );
}

/** Heaps of fallen sand, growing as the castle goes; `gone` washes them off. */
function heaps(g: G, s: Stage, t: number, plain: boolean) {
  const HEAPS = [
    { x: -52, w: 27, h: 17, at: 0.78 },
    { x: 51, w: 26, h: 15, at: 0.86 },
    { x: 0, w: 40, h: 12, at: 0.84 },
  ];
  for (const [j, o] of HEAPS.entries()) {
    const grown = easeOut(span(t, o.at, o.at + 0.4)),
      // The wave reaches the left one first and takes it down to nothing.
      wash = smoothstep(
        0,
        1,
        span(
          t,
          1.34 + 0.12 * j * (j === 2 ? 0.5 : 1),
          1.84 + 0.12 * j * (j === 2 ? 0.5 : 1),
        ),
      ),
      h = o.h * grown * (1 - wash),
      w = o.w * mix(0.7, 1, grown) * (1 + 0.16 * wash),
      a = 1 - smoothstep(0.2, 0.7, wash);
    if (h <= 0.4 || a <= 0) continue;
    const n = 15,
      line = Array.from({ length: n }, (_, i) => {
        const f = (i / (n - 1)) * 2 - 1;
        return {
          x: o.x + f * w,
          y:
            LINE +
            3 -
            h * (1 - Math.abs(f) ** 1.7) * (0.86 + 0.28 * hash(j * 20 + i)),
        };
      }),
      foot = Array.from({ length: 7 }, (_, i) => {
        const b = (i / 6) * Math.PI;
        return { x: o.x + Math.cos(b) * w, y: LINE + 3 + Math.sin(b) * 5.5 };
      });
    solidShape(
      g,
      [...line, ...foot].map(s.at),
      SAND.base,
      SAND.ink,
      1.8 * s.u,
      a,
    );
    g.fillStyle(SAND.lit, 0.9 * a).fillPoints(
      [
        ...line.slice(2, 8),
        { x: o.x - w * 0.15, y: LINE + 1 - h * 0.45 },
        { x: o.x - w * 0.6, y: LINE + 2 },
      ].map(s.at),
      true,
    );
    g.fillStyle(SAND.shade, 0.95 * a).fillPoints(
      [
        ...line.slice(9, 14),
        { x: o.x + w * 0.62, y: LINE + 6 },
        { x: o.x + w * 0.2, y: LINE + 5 },
      ].map(s.at),
      true,
    );
    if (plain) continue;
    for (let i = 0; i < 8; i++) {
      const f = mix(-0.75, 0.75, hash(j * 9 + i)),
        q = s.at({
          x: o.x + f * w,
          y: LINE + 4 - h * (1 - f * f) * mix(0.1, 0.75, hash(i + j * 5)),
        });
      disc(
        g.fillStyle(i % 2 ? SAND.wet : SAND.lit, 0.8 * a),
        q.x,
        q.y,
        1 * s.u,
      );
    }
  }
}

/** Clods that break off, tumble and burst on the floor into grains. */
function clods(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 8 : 18;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1,
      born = 0.68 + 0.017 * i,
      from = {
        x: side * mix(34, 62, hash(i + 3)),
        y: LINE - mix(34, 70, hash(i + 11)),
      },
      to = {
        x: from.x + side * mix(-12, 15, hash(i + 6)),
        y: mix(0, 13, hash(i + 15)),
      },
      fly = 0.27 + 0.08 * hash(i + 2),
      k = span(t, born, born + fly),
      r = mix(2.4, 5.2, hash(i + 8));
    if (k <= 0) continue;
    if (k < 1) {
      const c = {
          x: mix(from.x, to.x, k),
          y: mix(from.y, to.y, k * k) - 9 * Math.sin(Math.PI * k),
        },
        lump = Array.from({ length: 7 }, (_, j) => {
          const a = (j / 7) * TAU + k * 5 * side,
            q = r * mix(0.8, 1.15, hash(i * 7 + j));
          return s.at({ x: c.x + Math.cos(a) * q, y: c.y + Math.sin(a) * q });
        }),
        m = s.at({ x: c.x - r * 0.3, y: c.y - r * 0.35 });
      solidShape(g, lump, SAND.base, SAND.ink, 1.3 * s.u, Math.min(1, k * 8));
      disc(g.fillStyle(SAND.lit, Math.min(1, k * 8)), m.x, m.y, r * 0.42 * s.u);
      continue;
    }
    // Grains that skip out and lie.
    const e = span(t, born + fly, born + fly + 0.22),
      a = 1 - smoothstep(1.45, 1.8, t);
    for (let j = 0; j < 3 && a > 0 && (j < 1 || i % 3 === 0); j++) {
      const q = s.at({
        x: to.x + (hash(i * 3 + j) - 0.5) * 22 * easeOut(e),
        y:
          to.y +
          5 * (hash(i * 5 + j) - 0.5) -
          6 * Math.sin(Math.PI * e) * (j % 2 ? 1 : 0.5),
      });
      const size = mix(0.7, 1.9, hash(i * 7 + j)) * s.u;
      disc(g.fillStyle(SAND.ink, 0.8 * a), q.x, q.y, size + 0.7 * s.u);
      disc(g.fillStyle(j % 2 ? SAND.base : SAND.lit, a), q.x, q.y, size);
    }
  }
}

/**
 * The wave: a thin sheet of water that slides in over the floor behind a
 * foamy lip and drains back, thinning out toward where it came from.
 */
function wave(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const go = smoothstep(0, 1, span(t, 1.18, 1.68)),
    back = smoothstep(0, 1, span(t, 1.76, 2.32)),
    a = Math.min(1, go * 4) * (1 - smoothstep(0.3, 1, back));
  if (a <= 0) return;
  const lipAt = mix(-52, 74, go) - 46 * back,
    tail = -78,
    long = lipAt - tail,
    deep = 50 * Math.max(0.35, flat),
    n = plain ? 9 : 17,
    /** Its lip at `v` across (-1 far, 1 near): a bow of three foam lobes. */
    lip = (v: number, in_: number) =>
      lipAt -
      in_ -
      24 * v ** 4 -
      6 * Math.abs(Math.sin(v * 4.2 + 0.7 + t * 0.6)) -
      2 * Math.sin(v * 9 - t * 5),
    /** A point of the sheet; its near and far edges wander as water does. */
    wet = (x: number, v: number, in_: number): Pt => ({
      x,
      y:
        5 +
        v *
          (deep - in_ * 0.12) *
          (0.88 +
            0.09 * Math.sin(x * 0.075 + v * 2) +
            0.03 * Math.sin(x * 0.2)),
    }),
    across = Array.from({ length: n }, (_, i) => (i / (n - 1)) * 2 - 1),
    along = plain ? [0.3, 0.7] : [0.15, 0.3, 0.45, 0.6, 0.75, 0.9],
    /** The sheet from `from` of its length to `in_` behind its lip. */
    sheet = (from: number, in_: number) => {
      const x0 = (v: number) =>
          tail + long * from + 5 * Math.sin(v * 3 + from * 9) + 26 * v * v,
        side = (v: number, ks: number[]) =>
          ks.map((k) => wet(mix(x0(v), lip(v, in_), k), v, in_));
      return [
        ...across.map((v) => wet(lip(v, in_), v, in_)),
        ...side(1, [...along].reverse()),
        ...across.map((v) => wet(x0(v), v, in_)).reverse(),
        ...side(-1, along),
      ].map(s.at);
    };
  if (long < 34) return;
  g.fillStyle(SEA.ink, 0.34 * a).fillPoints(sheet(0.55, -1.6), true);
  // Thin where it came from, fuller and fuller toward the lip.
  const layers = plain
    ? [0, 0.2, 0.4]
    : [0, 0.07, 0.14, 0.21, 0.28, 0.35, 0.42, 0.49];
  for (const from of layers)
    g.fillStyle(SEA.foam, (plain ? 0.36 : 0.2) * a).fillPoints(
      sheet(from, 0),
      true,
    );
  for (const from of layers)
    g.fillStyle(SEA.base, (plain ? 0.4 : 0.22) * a).fillPoints(
      sheet(from, 5),
      true,
    );
  g.fillStyle(SEA.deep, 0.28 * a).fillPoints(sheet(0.5, 18), true);
  // The foam it left a moment ago, lace behind it, and the sand it carries.
  if (!plain)
    g.lineStyle(1.6 * s.u, SEA.foam, 0.6 * a).strokePoints(
      Array.from({ length: n }, (_, i) => {
        const v = ((i / (n - 1)) * 2 - 1) * 0.86;
        return s.at(wet(lip(v, 15 + 3 * Math.sin(v * 6)), v, 15));
      }),
    );
  for (let i = 0; i < (plain ? 5 : 12); i++) {
    const v = hash(i + 4) * 1.7 - 0.85,
      k = 0.2 + 0.7 * hash(i + 14) ** 0.7,
      p = s.at({
        x: tail + (long - 20) * k + 4 * Math.sin(t * 4 + i),
        y: 5 + v * deep,
      }),
      w = mix(6, 15, hash(i + 24)) * s.u;
    g.fillStyle(i % 3 ? SEA.foam : SAND.base, 0.6 * a * k).fillEllipse(
      p.x,
      p.y,
      w,
      w * 0.22,
      10,
    );
  }
}
export const SAND_CASTLE: DrawnEntrance = {
  length: LENGTH,
  still: 0.42,
  reach: { w: 176, h: 168, feet: 0.71 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc, SIZE),
      steps = plain ? 4 : 8,
      up = easeOut(span(t, 0, 0.3)),
      rise = 108 * (1 - up),
      lying = 1 - smoothstep(1.4, 2.0, t);
    softPool(
      under,
      s,
      { x: 2, y: LINE + 3, w: 154, flat },
      0x17132b,
      0.42 * up * lying,
      steps,
    );
    // Damp sand round its foot.
    softPool(
      under,
      s,
      { x: 0, y: LINE + 4, w: 148, flat },
      SAND.wet,
      0.6 * up * lying,
      steps,
    );
    for (const o of TOWERS)
      contactShadow(under, s, { x: o.x, y: LINE + 1, w: 40 }, up * lying);
    // It shakes before it goes.
    const shake =
        0.9 * Math.sin(t * 70) * span(t, 0.5, 0.7) * (1 - span(t, 0.7, 0.85)),
      built: Stage = {
        ...s,
        at: (p) => s.at({ x: p.x + shake, y: p.y + rise }),
      },
      pen =
        rise > 0.01 ? aboveFloor(under, s.at({ x: 0, y: LINE + 3 }).y) : under;
    mass(pen, built, WALL, slump(WALL.at, t), 6, plain);
    if (slump(TOWERS[0].at, t) < 0.9) flag(pen, built, t, 0);
    for (const o of TOWERS) mass(pen, built, o, slump(o.at, t), 3, plain);
    if (t < 0.7) {
      details(pen, built);
      cracks(pen, built, t);
    }
    heaps(under, s, t, plain);
    if (slump(TOWERS[0].at, t) >= 0.9)
      flag(under, s, t, smoothstep(1.42, 1.72, t));
    clods(under, s, t, plain);
    wave(under, s, t, flat, plain);
  },
};
