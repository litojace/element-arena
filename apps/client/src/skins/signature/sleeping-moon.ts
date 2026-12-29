import { smoothstep } from "../../animation/fade-curves";
import { easeOut, mix, span } from "../fx-timing";
import {
  cutStar,
  disc,
  limb,
  outOf,
  roundOff,
  TAU,
  type G,
  type Pen,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * The little moon asleep on Sweet Dreams' cloud (sweet-dreams.ts): Snoozaku's
 * baby. A crescent lying open like a cradle, craters in its cheeks, a rope
 * hammock slung between its tips with a star asleep in it, a starry nightcap
 * on one tip and a star on a golden hook on the other. A bubble at its mouth
 * swells and shrinks as it breathes.
 */
const MOON = {
  ink: 0x5b3627,
  shade: 0xe2b36a,
  base: 0xfbe6a6,
  lit: 0xfffbe2,
  pit: 0xcda05a,
  lash: 0x4a2038,
  blush: 0xff9f86,
};
const CAP = { base: 0x4a3fb4, lit: 0x7768e0, ink: 0x29205f };
const WOOL = { base: 0xfbeed6, shade: 0xd9c3b9 };
const ROPE = { base: 0xfff0d2, ink: 0x6b4a3c };
const GOLD = { ink: 0x7a4a12, base: 0xe9a92f, lit: 0xffe08a };
export const STAR = { ink: 0x6a4c1d, lit: 0xfff7cf, shade: 0xffcf55 };

/** Its middle in the scene, how big it is, how far it leans. */
const AT: Pt = { x: -80, y: -54 };
const R = 36;
const LEAN = -0.16;
/** What is cut out of the round to make the crescent. */
const BITE = { x: 3, y: -19, r: 25 };
/** Where the two tips are, round its middle. */
const tipAt = (side: number) =>
  side < 0 ? Math.atan2(-30.5, -19.5) : Math.atan2(-23.1, 27.3) + TAU;

const pts = (l: [number, number][]): Pt[] => l.map(([x, y]) => ({ x, y }));
/** Along its round edge from angle `from` to `to`, `r` out. */
const round = (r: number, from: number, to: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = mix(from, to, i / n);
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  });
/** The crescent: its back from tip to tip, then the bite the other way. */
function crescent(n: number): Pt[] {
  const [left, right] = [-1, 1].map(tipAt),
    back = round(R, left + (left < 0 ? TAU : 0), right - TAU, n),
    inner = (p: Pt) => Math.atan2(p.y - BITE.y, p.x - BITE.x),
    from = inner(back[n]),
    to = inner(back[0]);
  return [
    ...back,
    ...Array.from({ length: n - 3 }, (_, i) => {
      const a = mix(from, to < from ? to + TAU : to, (i + 1) / (n - 2));
      return {
        x: BITE.x + Math.cos(a) * BITE.r,
        y: BITE.y + Math.sin(a) * BITE.r,
      };
    }),
  ];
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

/** Craters: place, size. The last ones are only on High and Medium. */
const CRATERS: [number, number, number][] = [
  [-28.5, -6, 4.6],
  [-27, 11, 4.2],
  [29.5, 6, 4],
  [-24, -19, 2.4],
  [30, -9, 2.4],
];
const NIGHTCAP = pts([
  [16.3, -28.6],
  [15.4, -39.8],
  [22.6, -48.4],
  [34.3, -48.4],
  [43.3, -39.8],
  [45.1, -27.7],
  [40.6, -26.9],
  [36.1, -34.6],
  [31.6, -26.9],
  [23.5, -24.3],
]);
/** The hammock's upper rope and its belly, from tip to tip: high in the
 *  bite, so the crescent shows under it. */
const SLUNG = pts([
  [-18, -26],
  [-9, -20],
  [3, -18],
  [15, -19],
  [24, -23],
]);
const BELLY = pts([
  [-18, -26],
  [-10, -13],
  [3, -8],
  [16, -12],
  [24, -23],
]);
const HOOK = pts([
  [-21, -30],
  [-28, -43],
  [-41, -44],
  [-46, -33],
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
    lean = LEAN + 0.03 * Math.sin((t - 0.6) * 2.1),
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
  hammock(laid);
  face(laid);
  nightcap(laid);
  bubble(laid, breath, up);
}

function body({ pen, u, on, plain }: Laid) {
  pen.solid(crescent(plain ? 14 : 26).map(on), MOON.base, MOON.ink, 2 * u);
  // Light from above on its left, its underside in shade.
  pen.fill(band(0.1, 2.5, R - 0.6, 9).map(on), MOON.shade, 0.75);
  pen.fill(band(2.75, 4.05, R - 1.4, 7).map(on), MOON.lit);
  for (const [x, y, r] of plain ? CRATERS.slice(0, 3) : CRATERS) {
    // A bowl: its upper edge in shade, its lower lip lit.
    pen.spot(on({ x, y: y + r * 0.22 }), r * u, MOON.lit);
    pen.spot(on({ x, y }), r * 0.94 * u, MOON.pit);
    pen.spot(
      on({ x: x + r * 0.08, y: y + r * 0.26 }),
      r * 0.68 * u,
      MOON.shade,
    );
  }
}

/** A rope net from tip to tip, a star asleep in it. */
function hammock({ pen, g, u, on, t, plain }: Laid) {
  const rope = (line: Pt[], wide: number) => {
      const at = line.map(on);
      pen.line(at, (wide + 1.8) * u, ROPE.ink);
      pen.line(at, wide * u, ROPE.base);
    },
    per = plain ? 2 : 4,
    [slung, belly] = [SLUNG, BELLY].map((line) => curve(line, per * 3)),
    star = on({ x: 2, y: -20 + 0.7 * Math.sin(t * 2.1) });
  if (pen.seen(star)) cutStar(g, star.x, star.y, 10 * u, STAR, 1, 0.35);
  // Its mesh: ropes that cross between the two edges.
  const cells = plain ? 4 : 6,
    along = (line: Pt[], k: number) => line[Math.round(k * (line.length - 1))];
  for (let i = 0; i < cells; i++)
    for (const [p, q] of [
      [i, i + 1],
      [i + 1, i],
    ])
      pen.line(
        [along(slung, p / cells), along(belly, q / cells)].map(on),
        1.3 * u,
        ROPE.base,
      );
  rope(belly, 1.8);
  rope(slung, 2);
  // Wound round each tip.
  for (const [x, y, way] of [
    [-21, -26, -1],
    [27, -20, 1],
  ])
    for (const more of [0, 2.6])
      rope(
        pts([
          [x - 5, y + more - way * 1.6],
          [x + 5, y + more + way * 1.6],
        ]),
        1.8,
      );
}
/** A smooth line through a few points, `n` steps long. */
const curve = (line: Pt[], n: number) => {
  const wide = limb(line, () => 0.01, n);
  return wide.slice(0, Math.floor(wide.length / 2));
};

/** Two shut eyes with long lashes, a smile, warm cheeks. */
function face({ pen, g, u, on, plain }: Laid) {
  for (const x of [-20, 21]) {
    const cheek = on({ x, y: 19.5 });
    if (pen.seen(cheek))
      g.fillStyle(MOON.blush, 0.6).fillEllipse(
        cheek.x,
        cheek.y,
        10 * u,
        6 * u,
        14,
      );
  }
  for (const x of [-11, 12]) {
    const lid = Array.from({ length: 7 }, (_, i) => {
      const a = mix(Math.PI * 0.94, Math.PI * 0.06, i / 6);
      return { x: x + Math.cos(a) * 6.6, y: 11 + Math.sin(a) * 4.6 };
    });
    pen.line(lid.map(on), 2.5 * u, MOON.lash);
    for (const i of plain ? [1, 5] : [1, 3, 5]) {
      const p = lid[i];
      pen.line(
        [p, { x: p.x + (p.x - x) * 0.45, y: p.y + 3.2 }].map(on),
        1.6 * u,
        MOON.lash,
      );
    }
  }
  pen.line(
    pts([
      [-4, 20.5],
      [-2, 22.7],
      [1, 23.5],
      [4, 22.5],
      [6, 20.1],
    ]).map(on),
    2 * u,
    MOON.lash,
  );
}

/** A soft cone that flops over the right tip, stars on it, a wool brim. */
function nightcap({ pen, g, u, on, t, plain }: Laid) {
  const flop = 1.5 * Math.sin((t - 0.8) * 4.2),
    cap = (p: Pt) => on({ x: p.x, y: p.y + flop * smoothstep(28, 47, p.x) }),
    per = plain ? 2 : 4,
    pom = cap({ x: 45, y: -23 });
  pen.solid(roundOff(NIGHTCAP, per).map(cap), CAP.base, CAP.ink, 2 * u);
  pen.fill(
    roundOff(
      pts([
        [18.1, -34.6],
        [19, -40.6],
        [24.4, -45.8],
        [32.5, -45.8],
        [25.3, -41.5],
        [21.7, -34.6],
      ]),
      per,
    ).map(cap),
    CAP.lit,
  );
  for (const [x, y, r] of plain
    ? [[29, -39, 4.6]]
    : [
        [27, -37, 4.6],
        [37, -45, 3.6],
      ]) {
    const p = cap({ x, y });
    if (pen.seen(p)) cutStar(g, p.x, p.y, r * u, STAR, 1, 0.3);
  }
  pen.solid(
    limb(
      pts([
        [13, -28],
        [20, -24],
        [28, -23],
        [36, -26],
      ]),
      (k) => 4 + 0.7 * Math.abs(Math.sin(k * 11)),
      plain ? 8 : 14,
    ).map(on),
    WOOL.base,
    CAP.ink,
    1.8 * u,
  );
  pen.spot(pom, 6.2 * u, CAP.ink);
  pen.spot(pom, 4.7 * u, WOOL.shade);
  pen.spot({ x: pom.x - 0.9 * u, y: pom.y - 1.1 * u }, 3.4 * u, WOOL.base);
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

/** The bubble at the corner of its mouth, as big as the breath it holds. */
function bubble({ pen, g, u, on }: Laid, breath: number, up: number) {
  const from = on({ x: -5, y: 21 });
  if (!pen.seen(from)) return;
  const r = mix(2.4, 6.5, 0.5 + 0.5 * breath) * up * u,
    x = from.x - r * 0.95,
    y = from.y + r * 0.3;
  g.fillStyle(0xd9f4ff, 0.5);
  disc(g, x, y, r);
  g.lineStyle(1.5 * u, 0xffffff, 0.95).strokeEllipse(x, y, r * 2, r * 2, 20);
  g.fillStyle(0xffffff, 0.95).fillEllipse(
    x - r * 0.36,
    y - r * 0.42,
    r * 0.5,
    r * 0.34,
    9,
  );
}
