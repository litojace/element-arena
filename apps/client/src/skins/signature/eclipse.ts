import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import {
  cutStar,
  disc,
  softPool,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";
import type { DrawnVictory } from "./victory";

/**
 * Eclipse finale (level 85): a great sun comes up behind the winner, and the
 * moon slides across it. The sunlight on the floor narrows to crescents, as
 * it does under a tree in a real eclipse, and goes out; the corona opens in
 * long silk streamers to both sides, a thin sunset far behind them, as
 * totality has, and the last bead of sun sits on the rim like a diamond on a
 * ring. Then the moon slides on and the light comes back.
 *
 * Seconds: the sun 0–0.3, the moon across 0.22–0.68, total 0.68–1.75 with
 * the diamond at 0.7–1.15, the sun again 1.75–2.5, all of it fades 2.5–3.
 */
const LENGTH = 3;
const TOTAL = [0.68, 1.75] as const;

const SUN = {
  ink: 0x8a4a12,
  rim: 0xff9d2e,
  base: 0xffc94d,
  lit: 0xffec9c,
  white: 0xfffbe6,
};
const MOON = {
  ink: 0x0b0d1c,
  base: 0x1b1f38,
  lit: 0x2e3558,
  crater: 0x11142a,
  shine: 0x5b669a,
};
const CORONA = { edge: 0x3d4384, far: 0x93a4f0, mid: 0xffdf9c, near: 0xfffdf2 };
const DUSK = 0x1a1f45;
const NIGHTFALL = 0x10132f;
const HORIZON = { rose: 0xc98299, gold: 0xe0b685 };

/** The sun's middle and how big it is; the moon hides just all of it. */
const AT: Pt = { x: 0, y: -60 };
const R = 52;

/**
 * The corona's streamers: which way, how long, how wide. Long ones to both
 * sides, short fine ones at the poles, as the real one has; none is as long
 * as the next.
 */
const STREAMERS = [
  { turn: -0.1, long: 112, wide: 0.36 },
  { turn: 0.26, long: 90, wide: 0.27 },
  { turn: -0.48, long: 92, wide: 0.31 },
  { turn: -0.86, long: 50, wide: 0.26 },
  { turn: -1.2, long: 30, wide: 0.21 },
  { turn: -1.55, long: 21, wide: 0.2 },
  { turn: -1.9, long: 27, wide: 0.21 },
  { turn: -2.26, long: 48, wide: 0.26 },
  { turn: -2.64, long: 78, wide: 0.31 },
  { turn: -3.0, long: 108, wide: 0.36 },
  { turn: 2.9, long: 96, wide: 0.29 },
  { turn: 2.56, long: 50, wide: 0.24 },
  { turn: 0.6, long: 46, wide: 0.24 },
];
function corona(
  g: G,
  s: Stage,
  t: number,
  open: number,
  a: number,
  plain: boolean,
) {
  if (open <= 0 || a <= 0) return;
  const layers = [
    { colour: CORONA.edge, k: 1.03, w: 1.12, alpha: 0.55 },
    { colour: CORONA.far, k: 0.95, w: 0.86, alpha: 0.7 },
    { colour: CORONA.mid, k: 0.74, w: 0.62, alpha: 0.75 },
    { colour: CORONA.near, k: 0.5, w: 0.42, alpha: 0.95 },
  ];
  for (const o of plain ? layers.slice(1) : layers) {
    g.fillStyle(o.colour, o.alpha * a * open);
    for (const [i, ray] of STREAMERS.entries()) {
      const long =
          ray.long * o.k * open * (0.94 + 0.06 * Math.sin(t * 2.2 + i * 1.7)),
        // Each bows a little, away from the poles, like combed silk.
        bend =
          0.2 * Math.sign(Math.cos(ray.turn)) * Math.sign(-Math.sin(ray.turn)) +
          0.05 * Math.sin(t * 1.3 + i * 2.3),
        half = ray.wide * o.w,
        from = R - 3,
        /** Along one side of it: broad at the rim, then drawn out thin. */
        side = (way: number) =>
          [0, 0.16, 0.36, 0.6, 0.82].map((k) => {
            const b = ray.turn + way * half * (1 - k) ** 2.4 + bend * k * k,
              d = from + long * k;
            return s.at({
              x: AT.x + Math.cos(b) * d,
              y: AT.y + Math.sin(b) * d,
            });
          }),
        tip = s.at({
          x: AT.x + Math.cos(ray.turn + bend) * (from + long),
          y: AT.y + Math.sin(ray.turn + bend) * (from + long),
        });
      g.fillPoints([...side(-1), tip, ...side(1).reverse()], true);
    }
  }
  // Close to the rim it is one bright ring of light.
  const c = s.at(AT);
  for (const [d, alpha] of [
    [9, 0.28],
    [6, 0.4],
    [3.4, 0.9],
  ])
    disc(g.fillStyle(CORONA.near, alpha * a * open), c.x, c.y, (R + d) * s.u);
}

/** The sun: ink, a hot rim, its face, and light from inside its upper left. */
function sun(g: G, s: Stage, t: number, up: number, dark: number, a: number) {
  const c = s.at(AT),
    r = R * up * s.u;
  // Its flames: short tongues all round, licking.
  for (const [w, colour] of [
    [1, SUN.ink],
    [0.82, SUN.rim],
  ] as const)
    g.fillStyle(colour, a).fillPoints(
      Array.from({ length: 36 }, (_, i) => {
        const b = (i / 36) * TAU,
          flame = i % 2 ? 1.05 + 0.055 * (1 + Math.sin(t * 6 + i * 2.4)) : 1.03,
          // Behind the moon nothing of them shows.
          lick = mix(flame, 0.96, smoothstep(0.7, 1, dark));
        return {
          x: c.x + Math.cos(b) * (r * lick + (w === 1 ? 2.2 * s.u : 0)),
          y: c.y + Math.sin(b) * (r * lick + (w === 1 ? 2.2 * s.u : 0)),
        };
      }),
      true,
    );
  for (const [k, colour, off] of [
    [0.97, SUN.base, 0],
    [0.8, mixColour(SUN.base, SUN.lit, 0.55), 0.07],
    [0.6, SUN.lit, 0.13],
    [0.32, SUN.white, 0.2],
  ])
    disc(g.fillStyle(colour, a), c.x - r * off, c.y - r * off, r * k);
}

/** The moon, `from` its place over the sun: dark, cratered, lit on one edge. */
function moon(g: G, s: Stage, from: number, dark: number, a: number) {
  if (a <= 0) return;
  const c = s.at({ x: AT.x + from, y: AT.y - from * 0.2 }),
    r = (R + 1.5) * s.u;
  disc(g.fillStyle(MOON.ink, a), c.x, c.y, r + 1.6 * s.u);
  disc(g.fillStyle(mixColour(MOON.lit, MOON.base, dark), a), c.x, c.y, r);
  // Turned from the sun, all but its far edge is in shade.
  disc(g.fillStyle(MOON.base, a), c.x + r * 0.06, c.y + r * 0.07, r * 0.9);
  for (const [x, y, k] of [
    [-0.34, -0.3, 0.24],
    [0.3, -0.12, 0.17],
    [-0.08, 0.38, 0.28],
    [0.5, 0.36, 0.12],
    [0.12, -0.58, 0.12],
    [-0.6, 0.2, 0.11],
  ]) {
    const x0 = c.x + x * r,
      y0 = c.y + y * r;
    disc(
      g.fillStyle(MOON.shine, 0.5 * a),
      x0 + k * r * 0.12,
      y0 + k * r * 0.14,
      k * r,
    );
    disc(g.fillStyle(MOON.crater, a), x0, y0, k * r);
  }
}

/** The last bead of sun on the moon's rim: a cut diamond with long points. */
function diamond(g: G, s: Stage, t: number, a: number) {
  const k =
    smoothstep(TOTAL[0] - 0.04, TOTAL[0] + 0.12, t) *
    (1 - smoothstep(0.95, 1.3, t));
  if (k <= 0) return;
  // Low enough on the rim that its points stay clear of the winner's bar.
  const b = -2.68,
    p = s.at({
      x: AT.x + Math.cos(b) * (R + 1),
      y: AT.y + Math.sin(b) * (R + 1),
    });
  // Light with no edge round it.
  for (let r = 23; r > 6; r -= 2)
    disc(g.fillStyle(CORONA.near, 0.1 * a * k), p.x, p.y, r * s.u);
  cutStar(
    g,
    p.x,
    p.y,
    27 * k * s.u,
    { ink: 0xd9973a, lit: 0xffffff, shade: 0xffe9b0 },
    a * Math.min(1, k * 2),
    0.35 * (t - TOTAL[0]),
  );
}

/** Specks of sunlight on the floor: discs that the moon bites to crescents. */
const SPECKS = Array.from({ length: 12 }, (_, i) => ({
  x: mix(-140, 128, (i + 0.5 * hash(i)) / 12),
  y: mix(-8, 22, hash(i + 9)),
  r: mix(6, 10.5, hash(i + 21)),
}));
function specks(
  g: G,
  s: Stage,
  bite: number,
  from: number,
  flat: number,
  a: number,
  plain: boolean,
) {
  // `bite`: how far off the moon still is, in suns; at 0 nothing is left.
  const light = a * smoothstep(0.02, 0.4, bite);
  if (light <= 0) return;
  const way = Math.sign(from) || 1;
  g.fillStyle(SUN.lit, 0.72 * light);
  for (let i = 0; i < SPECKS.length; i += plain ? 2 : 1) {
    const o = SPECKS[i],
      n = 9,
      /** Where the moon's edge cuts it: a circle as big, `bite` away. */
      far = Math.min(2, bite),
      open = Math.acos(Math.min(1, far / 2)),
      arc = (c: number, a0: number, a1: number) =>
        Array.from({ length: n }, (_, j) => {
          const b = mix(a0, a1, j / (n - 1));
          return s.at({
            // Upside down, as a pinhole throws it.
            x: o.x + way * (c + Math.cos(b)) * o.r,
            y: o.y + Math.sin(b) * o.r * flat * 1.3,
          });
        });
    // The sun's own edge away from the moon, then the moon's edge back.
    g.fillPoints(
      [...arc(0, -Math.PI + open, Math.PI - open), ...arc(-far, open, -open)],
      true,
    );
  }
}

/** The sky it hangs in goes dark: deep behind the moon, without an edge. */
function nightfall(g: G, s: Stage, dark: number, a: number, steps: number) {
  if (dark <= 0 || a <= 0) return;
  const c = s.at({ x: 0, y: -70 });
  for (let i = 0; i < steps; i++) {
    const far = i / (steps - 1),
      k = 1 - 0.66 * far;
    // Each ring inward adds more, so the outermost can't be made out.
    g.fillStyle(NIGHTFALL, ((0.25 + 2 * far) * a * dark) / steps);
    g.fillEllipse(c.x, c.y, 372 * k * s.u, 176 * k * s.u, 30);
  }
}
/**
 * Sunset far behind it, all round the horizon, while the sun is hidden
 * overhead: thin broken bands well up behind the winner, never on the floor
 * at their feet, where a warm patch would read as a warning.
 */
const SUNSET = [
  { x: -104, y: -30, w: 122, h: 9 },
  { x: 108, y: -31, w: 116, h: 9 },
  { x: -84, y: -21, w: 74, h: 5 },
  { x: 90, y: -22, w: 82, h: 5 },
  { x: -136, y: -39, w: 56, h: 5 },
  { x: 140, y: -40, w: 48, h: 4.4 },
];
function horizon(g: G, s: Stage, dark: number, a: number, steps: number) {
  if (dark <= 0 || a <= 0) return;
  for (const [i, band] of SUNSET.entries()) {
    const c = s.at(band);
    g.fillStyle(i % 2 ? HORIZON.gold : HORIZON.rose, (0.62 * a * dark) / steps);
    for (let j = 0; j < steps; j++) {
      const k = 1 - j / (steps + 1);
      g.fillEllipse(c.x, c.y, band.w * k * s.u, band.h * k * s.u, 18);
    }
  }
}

/** Stars come out on both sides of it while it is dark. */
const NIGHT = [
  { x: 118, y: -128, r: 7.4 },
  { x: -124, y: -122, r: 6.6 },
  { x: 152, y: -104, r: 5 },
  { x: -156, y: -96, r: 4.6 },
  { x: 96, y: -108, r: 3.8 },
  { x: -98, y: -138, r: 4 },
  { x: 160, y: -140, r: 4.2 },
  { x: -164, y: -132, r: 5.4 },
  { x: 164, y: -36, r: 4.4 },
  { x: -160, y: -34, r: 4 },
];
function stars(
  g: G,
  s: Stage,
  t: number,
  dark: number,
  a: number,
  plain: boolean,
) {
  for (let i = 0; i < NIGHT.length; i += plain ? 2 : 1) {
    const o = NIGHT[i],
      show = a * smoothstep(i * 0.05, 0.4 + i * 0.05, dark),
      p = s.at(o);
    cutStar(
      g,
      p.x,
      p.y,
      o.r * (0.9 + 0.1 * Math.sin(t * 3 + i * 2)) * s.u,
      { ink: DUSK, lit: 0xffffff, shade: i % 3 ? 0xffe3a6 : 0xc9bcff },
      show,
    );
  }
}

export const ECLIPSE: DrawnVictory = {
  length: LENGTH,
  still: 0.92,
  reach: { w: 384, h: 234, feet: 0.6 },
  draw(under, x, y, sc, t, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      a = Math.min(1, t * 8) * (1 - smoothstep(2.5, LENGTH, t)),
      up = pop(span(t, 0, 0.3)),
      /** The moon comes from the right, stops, and leaves to the left. */
      come = 1 - easeOut(span(t, 0.22, TOTAL[0])),
      go = smoothstep(TOTAL[1], 2.6, t),
      from = come > 0 ? come * 132 : -go * 80,
      bite = Math.abs(from) / R,
      dark = 1 - smoothstep(0, 0.75, bite),
      steps = plain ? 6 : 16;
    if (a <= 0) return;
    // Its light on the floor; dusk in its place while the sun is hidden.
    softPool(
      under,
      s,
      { x: 0, y: 2, w: 350, flat },
      DUSK,
      0.5 * a * dark,
      steps,
    );
    softPool(
      under,
      s,
      { x: 0, y: 2, w: 330, flat },
      SUN.lit,
      0.42 * a * up * (1 - dark),
      steps,
    );
    nightfall(under, s, dark, a, plain ? 8 : 26);
    horizon(under, s, dark, a, plain ? 4 : 9);
    specks(under, s, bite, from, flat, a * up, plain);
    stars(under, s, t, dark, a, plain);
    corona(under, s, t, smoothstep(0.35, 1, dark), a, plain);
    sun(under, s, t, up, dark, a);
    moon(
      under,
      s,
      from,
      dark,
      a * smoothstep(0.2, 0.34, t) * (1 - smoothstep(2.2, 2.5, t)),
    );
    diamond(under, s, t, a);
  },
};
