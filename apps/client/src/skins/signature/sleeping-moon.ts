import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, span } from "../fx-timing";
import {
  cutStar,
  disc,
  limb,
  outOf,
  roundOff,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * The little moon asleep on Sweet Dreams' cloud (sweet-dreams.ts): Snoozaku's
 * baby. A crescent that leans back, its bite open to the upper left and its
 * sleeping face on the thick side, a starry nightcap pulled down over its upper
 * tip and a star on a golden hook at the lower one, outside the bite: a star
 * in a crescent is a faith's sign. A bubble at the corner of its mouth swells and shrinks as it
 * breathes.
 */
const MOON = {
  ink: 0x5b3627,
  shade: 0xe2b36a,
  base: 0xfbe6a6,
  lit: 0xfffbe2,
  dent: 0xeccb86,
  lash: 0x4a2038,
  blush: 0xff9f86,
};
const CAP = { base: 0x4a3fb4, lit: 0x7768e0, ink: 0x29205f };
const WOOL = { base: 0xfbeed6, shade: 0xd9c3b9 };
const GOLD = { ink: 0x7a4a12, base: 0xe9a92f, lit: 0xffe08a };
export const STAR = { ink: 0x6a4c1d, lit: 0xfff7cf, shade: 0xffcf55 };

/** Its middle in the scene, and how big it is. */
const AT: Pt = { x: -86, y: -59 };
const R = 38;
/** What is cut out of the round to make the crescent. */
const BITE = { x: -12, y: -19, r: 27 };
/** Where the two tips are, round its middle: the lower one, the upper one. */
const TIPS = { low: 3.373, high: -1.359 };

const pts = (l: [number, number][]): Pt[] => l.map(([x, y]) => ({ x, y }));
/** Along its round edge from angle `from` to `to`, `r` out. */
const round = (r: number, from: number, to: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
/** The crescent: its back from tip to tip, then the bite the other way. */
function crescent(n: number): Pt[] {
  const back = round(R, TIPS.low, TIPS.high, n),
    inner = (p: Pt) => Math.atan2(p.y - BITE.y, p.x - BITE.x),
    [from, to] = [inner(back[n]), inner(back[0])],
    bite = Array.from({ length: n - 3 }, (_, i) => {
      const a = mix(from, to, (i + 1) / (n - 2));
      return {
        x: BITE.x + Math.cos(a) * BITE.r,
        y: BITE.y + Math.sin(a) * BITE.r,
      };
    });
  return [...back, ...bite];
}
/** A band that lies along its edge, thick in the middle, a point at each end. */
function band(from: number, to: number, r: number, thick: number, n = 12) {
  const outer = round(r, from, to, n);
  return [
    ...outer,
    ...outer
      .map((p, i) => {
        const k = 1 - (thick * Math.sin((i / n) * Math.PI)) / r;
        return { x: p.x * k, y: p.y * k };
      })
      .slice(1, -1)
      .reverse(),
  ];
}

/** Soft dents in its skin, clear of its face: place, size. */
const DENTS: [number, number, number][] = [
  [-25, 11, 4.6],
  [-14, 27, 3.4],
  [29, -9, 4.2],
];
/** The middle of its face, on the thick side, and how far that leans. */
const FACE = { x: 9, y: 15, lean: -0.14 };
/** The nightcap from the middle of its brim: it flops to the left, away from
 *  the fighter. */
const CAP_AT = { x: 14, y: -24.5, lean: -0.2 };
const NIGHTCAP = pts([
  [15, 0],
  [15, -13],
  [7, -23],
  [-7, -24],
  [-18, -16],
  [-22, -4],
  [-17, -3],
  [-14, -9],
  [-13, 0],
  [0, 3],
]);
const CAP_LIGHT = pts([
  [-15, -12],
  [-8, -20],
  [3, -21],
  [8, -18],
  [-1, -16],
  [-9, -9],
]);
const BRIM = pts([
  [-15, 0],
  [-6, 3],
  [5, 3.4],
  [15, 1],
]);
const HOOK = pts([
  [-35, -9],
  [-35, -25],
  [-41, -30],
  [-44, -21],
]);

/** How far it is up out of the cloud: 0.17 to 0.52 s, and back in at the end. */
const upAt = (t: number) =>
  easeOut(span(t, 0.17, 0.52)) * (1 - smoothstep(2.32, 2.72, t) ** 1.3);

interface Laid {
  pen: Pen;
  g: G;
  /** A length on the screen. */
  u: number;
  /** Puts a point of the moon on the screen. */
  on: (p: Pt) => Pt;
  t: number;
  plain: boolean;
}

export function sleepingMoon(g: G, s: Stage, t: number, plain: boolean) {
  const up = upAt(t);
  if (up <= 0.02) return;
  const breath = Math.sin((t - 0.6) * 4.2),
    // It rocks a little, as a cradle does.
    lean = 0.03 * Math.sin((t - 0.6) * 2.1),
    [c, n] = [Math.cos(lean), Math.sin(lean)],
    laid: Laid = {
      // Sunk in the cloud, whose front puffs hide the edge.
      pen: outOf(g, s.at({ x: 0, y: -11 }).y),
      g,
      u: s.u,
      on: ({ x, y }) => {
        const high = (y - R) * (1 + 0.02 * breath) + R;
        return s.at({
          x: AT.x + x * c - high * n,
          y: AT.y + x * n + high * c + 92 * (1 - up),
        });
      },
      t,
      plain,
    };
  hook(laid);
  body(laid);
  face(laid);
  nightcap(laid);
  bubble(laid, breath, up);
}

function body({ pen, u, on, plain }: Laid) {
  pen.solid(crescent(plain ? 14 : 26).map(on), MOON.base, MOON.ink, 2 * u);
  // Light from above on its left, its underside in shade.
  pen.fill(band(-0.2, 2.3, R - 0.6, 8).map(on), MOON.shade, 0.7);
  pen.fill(band(2.5, 3.55, R - 1.4, 5).map(on), MOON.lit);
  for (const [x, y, r] of DENTS) {
    pen.spot(on({ x: x + 0.5, y: y + 1 }), r * u, MOON.lit);
    pen.spot(on({ x, y }), r * u, MOON.dent);
  }
}

/** A smooth line through a few points, `n` steps long. */
const curve = (line: Pt[], n: number) => {
  const wide = limb(line, () => 0.01, n);
  return wide.slice(0, Math.floor(wide.length / 2));
};

/** Lays a piece that leans by itself, round its own middle, on the moon. */
const leaning =
  (on: Laid["on"], at: { x: number; y: number; lean: number }) => (p: Pt) => {
    const [c, n] = [Math.cos(at.lean), Math.sin(at.lean)];
    return on({ x: at.x + p.x * c - p.y * n, y: at.y + p.x * n + p.y * c });
  };

/** Two shut eyes with long lashes, a smile, warm cheeks. */
function face({ pen, g, u, on, plain }: Laid) {
  const put = leaning(on, FACE);
  for (const x of [-19, 19]) {
    const cheek = put({ x, y: 7 });
    if (pen.seen(cheek))
      g.fillStyle(MOON.blush, 0.6).fillEllipse(
        cheek.x,
        cheek.y,
        10 * u,
        6 * u,
        14,
      );
  }
  for (const x of [-12, 12]) {
    const lid = Array.from({ length: 9 }, (_, i) => {
      const a = mix(Math.PI * 0.96, Math.PI * 0.04, i / 8);
      return { x: x + Math.cos(a) * 9, y: -4 + Math.sin(a) * 6.6 };
    });
    pen.line(lid.map(put), 3 * u, MOON.lash);
    for (const i of plain ? [1, 7] : [1, 4, 7]) {
      const p = lid[i];
      pen.line(
        [p, { x: p.x + (p.x - x) * 0.4, y: p.y + 3.6 }].map(put),
        2 * u,
        MOON.lash,
      );
    }
  }
  pen.line(
    pts([
      [-4.6, 8.4],
      [-2.4, 10.8],
      [0.4, 11.5],
      [3.2, 10.7],
      [5, 8.2],
    ]).map(put),
    2.4 * u,
    MOON.lash,
  );
}

/** A soft cone pulled down over the upper tip, stars on it, a wool brim. */
function nightcap({ pen, g, u, on, t, plain }: Laid) {
  const flop = 1.4 * Math.sin((t - 0.8) * 4.2),
    put = leaning(on, CAP_AT),
    cap = (p: Pt) =>
      put({ x: p.x, y: p.y + flop * (1 - smoothstep(-20, -4, p.x)) }),
    per = plain ? 2 : 4,
    pom = cap({ x: -20, y: 0 });
  pen.solid(roundOff(NIGHTCAP, per).map(cap), CAP.base, CAP.ink, 2 * u);
  pen.fill(roundOff(CAP_LIGHT, per).map(cap), CAP.lit);
  for (const [x, y, r] of plain
    ? [[3, -11, 5]]
    : [
        [4, -10, 5],
        [-9, -15, 3.8],
      ]) {
    const p = cap({ x, y });
    if (pen.seen(p)) cutStar(g, p.x, p.y, r * u, STAR, 1, 0.3);
  }
  pen.solid(
    limb(BRIM, (k) => 4 + 0.7 * Math.abs(Math.sin(k * 11)), plain ? 8 : 14).map(
      put,
    ),
    WOOL.base,
    CAP.ink,
    1.8 * u,
  );
  pen.spot(pom, 6.2 * u, CAP.ink);
  pen.spot(pom, 4.7 * u, WOOL.shade);
  pen.spot({ x: pom.x - 0.8 * u, y: pom.y - u }, 3.5 * u, WOOL.base);
}

/** A star on a golden hook at its left tip, swinging a little. */
function hook({ pen, g, u, on, t, plain }: Laid) {
  const line = curve(HOOK, plain ? 7 : 12).map(on),
    end = line[line.length - 1],
    swing = 2.2 * Math.sin(t * 2.6),
    star = { x: end.x + swing * u, y: end.y + 10 * u };
  pen.line(line, 5 * u, GOLD.ink);
  pen.line(line, 3 * u, GOLD.base);
  if (!plain)
    pen.line(
      line.map((p) => ({ x: p.x - 0.4 * u, y: p.y - 0.7 * u })),
      1 * u,
      GOLD.lit,
    );
  pen.line([end, star], 1.4 * u, GOLD.ink);
  if (pen.seen(star)) cutStar(g, star.x, star.y, 9 * u, STAR, 1, swing * 0.06);
}

/** The bubble at the corner of its mouth, as big as the breath it holds: its
 *  edge stays at the corner, and it grows down past its chin. */
function bubble({ pen, g, u, on }: Laid, breath: number, up: number) {
  const from = leaning(on, FACE)({ x: -4.8, y: 9 });
  if (!pen.seen(from)) return;
  const r = mix(2.4, 6, 0.5 + 0.5 * breath) * up * u,
    x = from.x - r * 0.6,
    y = from.y + r * 0.8;
  g.fillStyle(0xbfe6fb, 0.75);
  disc(g, x, y, r);
  g.lineStyle(1.5 * u, 0x7fb6de, 1).strokeEllipse(x, y, r * 2, r * 2, 20);
  g.fillStyle(0xffffff, 0.95).fillEllipse(
    x - r * 0.36,
    y - r * 0.42,
    r * 0.5,
    r * 0.34,
    9,
  );
}
