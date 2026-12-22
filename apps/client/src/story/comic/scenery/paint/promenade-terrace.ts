/**
 * The Sun Atrium's terrace that night (panel 16): over its balustrade the
 * Promenade's long glass roof, lit from inside, dark peaks far to the
 * north, and one small light over them, too high for a star.
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { FRAME } from "../vale-frame";
import {
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  ink,
  mix,
  rng,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import type { Lamp, NightScene } from "./night";
import { eveningSky, stars } from "./promenade-ends";
import { marbleAt, marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { cypress, flowerHeap, hedgeFill } from "./promenade-planting";
import { LAMP_GLOBE, TAU, lampGlobe, lampPost } from "./promenade-props";

const plain = (col: RGB) => col;

/** A summit: where it stands, how high over the range's foot, how wide. */
export type Summit = readonly [x: number, high: number, wide: number];
/** Night air: a peak's foot sinks into it. */
const nightAir = (col: RGB, height: number) =>
  mix(col, PROM.nightLow, clamp01(0.62 - height) * 0.9);
/** Snow caught in patches, thinner lower down, each at its own height. */
function inPatches(x: number, y: number, height: number, seed: number) {
  const gully = fbm(x / 13, y / 44, seed + 6, 3);
  const snow = clamp01((gully - 0.86 + height * 0.42) * 11);
  const line = 0.42 + (fbm(x / 17, 9, seed + 7, 2) - 0.5) * 0.36;
  return snow * clamp01((height - line) * 5);
}
/**
 * Snow along a crest and down its gullies, `off` from the summit and `deep`
 * under the crest: each gully runs down and away from the summit and
 * narrows to nothing, the higher its head the longer.
 */
function inGullies(off: number, deep: number, height: number, seed: number) {
  // Where on the crest this gully started; it bends as the rock makes it.
  const bend = (fbm(off / 24, deep / 26, seed + 9, 3) - 0.5) * 30;
  const away = clamp01(Math.abs(off) / 40) * Math.sign(off);
  const head = off - away * deep * 0.42 + bend * clamp01(deep / 24);
  const cut = 1 - Math.abs(2 * fbm(head / 21, 4.7, seed + 6, 2) - 1);
  const high = clamp01((height + deep / 150 - 0.5) * 2.2);
  const reach = (4 + 66 * clamp01((cut - 0.6) * 2.6) ** 1.6) * high;
  const ragged = (fbm(off / 7, deep / 9, seed + 8, 2) - 0.5) * 8;
  return clamp01((reach - deep + ragged) / 9) * clamp01(1.1 - deep / 80);
}
/**
 * A range of dark peaks: sharp summits, one flank each to the starlight,
 * a little snow caught in the high gullies, mist at their feet.
 */
export function peaks(
  c: Ctx,
  o: {
    base: number;
    range: readonly Summit[];
    seed: number;
    col: RGB;
    /** What the air makes of a color, `height` (0 foot, 1 summit) up. */
    air?: (col: RGB, height: number, x: number) => RGB;
    /** Where two peaks meet, how gently their flanks run together: 0 (as
     *  the comic's own) cuts one off at the other. */
    joins?: number;
    /** How the snow lies: "patches" (the comic's own) or "gullies", along
     *  the crests and down between the spurs, thinning out. */
    snow?: "patches" | "gullies";
  },
) {
  const air = o.air ?? nightAir;
  const { base, range, seed, col, joins = 0, snow = "patches" } = o;
  const tall = Math.max(...range.map(([, high]) => high)) + 30;
  const crag = (x: number) =>
    (fbm(x / 34, 3.1, seed + 2, 4) - 0.5) * 34 +
    (fbm(x / 9, 5, seed, 2) - 0.5) * 9;
  /** The highest flank over `x`: its ground, whose it is, and how far the
   *  next one lies under it. */
  const flank = (x: number) => {
    let high = 0,
      own = range[0],
      second = 0,
      next = range[0];
    for (const peak of range) {
      const [px, ph, pw] = peak;
      const at = ph * Math.max(0, 1 - Math.abs(x - px) / pw) ** 1.12;
      if (at > high) [second, next, high, own] = [high, own, at, peak];
      else if (at > second) [second, next] = [at, peak];
    }
    const top = base - high - crag(x) * clamp01(high / 60);
    return { top, own, next, apart: high - second };
  };
  /** The rock, snow and air at (x, y) on this summit's side. */
  const rock = ([px, ph]: Summit, x: number, y: number, deep: number): RGB => {
    // The arete runs down from the summit, wandering; west of it is lit.
    const arete = px + (fbm(y / 30, px, seed + 4, 3) - 0.5) * 80;
    const spur = fbm(x / 26 + y / 60, y / 80, seed + 5, 3) - 0.5;
    const lit = x < arete + spur * 60;
    let shown = tone(col, (lit ? 0.12 : -0.2) + spur * 0.3);
    const height = (base - y) / ph;
    const kept =
      snow === "gullies"
        ? inGullies(x - px, deep, height, seed + px)
        : inPatches(x, y, height, seed);
    shown = mix(shown, mix(PROM.white, col, lit ? 0.38 : 0.68), kept * 0.75);
    return air(shown, height, x);
  };
  texture(c, 0, base - tall, FRAME.w, tall + 260, 1.6, (x, y) => {
    const { top, own, next, apart } = flank(x),
      deep = y - top;
    if (deep < 0) return [0, 0, 0, 0];
    let shown = rock(own, x, y, deep);
    if (apart < joins)
      shown = mix(shown, rock(next, x, y, deep), (1 - apart / joins) / 2);
    return [...shown, 255 * clamp01(deep / 1.6)] as [
      number,
      number,
      number,
      number,
    ];
  });
}
const FAR_RANGE: readonly Summit[] = [
  [90, 120, 330],
  [420, 170, 360],
  [820, 128, 340],
  [1180, 188, 380],
  [1520, 140, 330],
  [1900, 172, 360],
  [2280, 236, 420],
  [2640, 150, 340],
  [2990, 196, 380],
  [3400, 160, 380],
];
const NEAR_RANGE: readonly Summit[] = [
  [230, 128, 300],
  [640, 96, 280],
  [990, 142, 330],
  [1370, 100, 300],
  [1720, 116, 320],
  [2080, 150, 330],
  [2470, 104, 300],
  [2820, 136, 320],
  [3190, 98, 300],
  [3560, 148, 320],
];

export function nightFar(c: Ctx) {
  eveningSky(
    c,
    FRAME.h,
    [
      [0, PROM.nightHigh],
      [0.36, mix(PROM.nightHigh, PROM.nightLow, 0.5)],
      [0.62, PROM.nightLow],
      [1, PROM.nightLow],
    ],
    { col: mix(PROM.nightLow, PROM.duskMid, 0.4), much: 0.3, seed: 23 },
  );
  // The river of stars, leaning across the north.
  c.save();
  c.globalCompositeOperation = "lighter";
  const r = rng(29);
  for (let i = 0; i < 260; i++) {
    const t = r(),
      off = (r() + r() + r() - 1.5) * 105;
    const x = 380 + t * 2900,
      y = 330 - t * 300 + off;
    blob(
      c,
      x,
      y,
      50 + r() * 80,
      24 + r() * 34,
      mix(PROM.nightLow, PROM.duskMid, r()),
      0.075,
    );
    if (i % 2) blob(c, x + r() * 40, y, 2.6, 2.6, PROM.white, 0.5 * r());
  }
  c.restore();
  stars(c, { n: 420, to: 440, seed: 25, a: 0.95 });
  peaks(c, { base: 478, range: FAR_RANGE, seed: 31, col: PROM.peakFar });
  peaks(c, { base: 520, range: NEAR_RANGE, seed: 37, col: PROM.peak });
}

/** The light itself: steady, warm at its heart, in a thin cold halo. */
export function highLight(c: Ctx) {
  const m = PROMENADE_BOXES.highLight.w / 2;
  blob(c, m, m, 80, 80, PROM.duskSun, 0.3);
  blob(c, m, m, 34, 34, PROM.goldLit, 0.6);
  blob(c, m, m, 12, 12, PROM.white, 1);
  c.beginPath();
  c.arc(m, m, 5.5, 0, TAU);
  c.fillStyle = "#fffdf0";
  c.fill();
}

export const ROOF = { foot: 640, ridge: 432, rib: 150, lean: 62 } as const;
/** A point on the long roof's near side: along it, and up its curve (0–1). */
const onRoof = (x: number, t: number): [number, number] => [
  x + ROOF.lean * Math.sin((Math.PI / 2) * t),
  ROOF.foot - (ROOF.foot - ROOF.ridge) * Math.sin((Math.PI / 2) * t) ** 0.86,
];
const COURSES = [0, 0.2, 0.42, 0.66, 1] as const;

/** The Promenade's glass vault from outside, running across the picture. */
export function longRoof(c: Ctx, glow: (panes: [number, number][][]) => void) {
  const panes: [number, number][][] = [];
  for (let x = -ROOF.rib * 1.5, i = 0; x < FRAME.w + 20; x += ROOF.rib, i++)
    for (let k = 0; k < COURSES.length - 1; k++) {
      const pane = [
        onRoof(x, COURSES[k]),
        onRoof(x + ROOF.rib, COURSES[k]),
        onRoof(x + ROOF.rib, COURSES[k + 1]),
        onRoof(x, COURSES[k + 1]),
      ];
      panes.push(pane);
      trace(c, pane);
      c.fillStyle = css(
        mix(PROM.glassDeep, PROM.glass, 0.25 + hash01(i, k + 3) * 0.4),
      );
      c.fill();
    }
  glow(panes);
  for (let x = -ROOF.rib * 1.5; x < FRAME.w + 20; x += ROOF.rib) {
    const wide = 11;
    const side = (off: number) =>
      COURSES.flatMap((t, i) => {
        const next = COURSES[i + 1];
        return next === undefined
          ? [onRoof(x + off, t)]
          : [onRoof(x + off, t), onRoof(x + off, (t + next) / 2)];
      });
    trace(c, [...side(-wide / 2), ...side(wide / 2).reverse()]);
    c.fillStyle = css(PROM.gold);
    c.fill();
    ink(c, 1.5, 0.7);
  }
  for (const t of COURSES) {
    const [, y] = onRoof(0, t);
    const thick = t === 1 ? 16 : t === 0 ? 20 : 6;
    c.beginPath();
    c.rect(-10, y - thick / 2, FRAME.w + 20, thick);
    c.fillStyle = css(t === 0 ? PROM.marble : PROM.gold);
    c.fill();
    ink(c, 1.6, 0.7);
  }
  // A crest of small gilt suns along the ridge.
  for (let x = -40; x < FRAME.w; x += ROOF.rib) {
    c.beginPath();
    c.arc(x, ROOF.ridge - 17, 9, 0, TAU);
    c.fillStyle = css(PROM.goldLit);
    c.fill();
    ink(c, 1.6, 0.75);
  }
}

/** The boulevard's lamps under the glass: bright over each, dim between. */
function roofGlow(c: Ctx, pane: [number, number][]) {
  const x = (pane[0][0] + pane[1][0]) / 2,
    low = pane[0][1];
  const up = clamp01((ROOF.foot - low) / (ROOF.foot - ROOF.ridge));
  const near = 0.5 + 0.5 * Math.cos((x / 600) * TAU);
  const warmth = near * 0.75 + 0.3 - up * 0.45;
  const g = c.createLinearGradient(0, pane[2][1], 0, low);
  const col = (k: number) => mix([96, 74, 104], [255, 204, 122], clamp01(k));
  g.addColorStop(0, css(col(warmth - 0.16), 0.9));
  g.addColorStop(1, css(col(warmth + 0.16), 0.9));
  trace(c, pane);
  c.fillStyle = g;
  c.fill();
}

const RAIL = { top: 588, foot: 742 } as const;
/** The balustrade: turned balusters between piers, urns on the piers. */
function balustrade(c: Ctx) {
  const bay = 520;
  for (let p = -1; p * bay < FRAME.w + bay; p++) {
    const x = p * bay + 240;
    const n = 9;
    for (let i = 0; i < n; i++) {
      c.save();
      c.translate(x + 66 + ((bay - 132) * (i + 0.5)) / n, RAIL.foot - 16);
      turned(c, 1, {
        y0: 0,
        y1: -112,
        half: (t) =>
          7 +
          11 * Math.exp(-(((t - 0.34) / 0.2) ** 2)) +
          (t < 0.07 || t > 0.93 ? 8 : 0),
        side: -1,
        seed: 300 + p * 10 + i,
        haze: plain,
        line: 1.8,
      });
      c.restore();
    }
  }
  marbleBlock(c, 1, plain, {
    x: FRAME.w / 2,
    y: RAIL.foot,
    w: FRAME.w + 40,
    h: 18,
    top: 0,
    seed: 310,
  });
  marbleBlock(c, 1, plain, {
    x: FRAME.w / 2,
    y: RAIL.top + 26,
    w: FRAME.w + 40,
    h: 24,
    top: 10,
    seed: 311,
  });
  for (let p = 0; p * bay < FRAME.w + bay; p++) {
    const x = p * bay + 240;
    marbleBlock(c, 1, plain, {
      x,
      y: RAIL.foot + 6,
      w: 112,
      h: 176,
      top: 12,
      seed: 320 + p,
    });
    c.fillStyle = css(PROM.gold);
    c.fillRect(x - 62, RAIL.foot - 176, 124, 8);
    // Not behind the cast: urns only out at the sides.
    if (x > FRAME.w * 0.3 && x < FRAME.w * 0.69) continue;
    c.save();
    c.translate(x, RAIL.foot - 184);
    flowerHeap(c, 1, plain, {
      x: 0,
      y: -62,
      w: 128,
      h: 66,
      n: 34,
      seed: 330 + p,
    });
    turned(c, 1, {
      y0: 0,
      y1: -66,
      half: (t) =>
        18 + 34 * clamp01(t * 1.5 - 0.3) ** 0.7 + (t < 0.12 ? 10 : 0),
      side: -1,
      seed: 340 + p,
      haze: plain,
    });
    c.restore();
  }
}

/** The terrace's floor in long slabs, seen low. */
function terraceFloor(c: Ctx) {
  texture(c, 0, RAIL.foot, FRAME.w, FRAME.h - RAIL.foot, 1.4, (px, py) => {
    const s = (py - 504) / 234,
      x = (px - 1800) / s,
      d = 900 / s;
    const i = Math.floor(x / 260 + 0.5),
      j = Math.floor(d / 190);
    const ex = Math.abs(x / 260 + 0.5 - i - 0.5) * 260,
      ed = Math.min(d / 190 - j, 1 - (d / 190 - j)) * 190;
    let col = marbleAt(x, d, 351, hash01(i, j));
    if ((i + j) % 2) col = mix(col, PROM.rose, 0.34);
    if (130 - ex < 2.6 || ed < 3) col = mix(col, PROM.gold, 0.6);
    return [...tone(col, (valueNoise(px / 3, py / 3, 5) - 0.5) * 0.06), 255];
  });
  castShade(c, (g) => g.fillRect(0, RAIL.foot - 4, FRAME.w, 20), 14);
}

const POSTS: readonly number[] = [500, 3130];
type TerraceLamps = "roof" | "posts";
export const NIGHT_SCENE: NightScene<TerraceLamps> = {
  w: FRAME.w,
  h: FRAME.h,
  always: ["roof", "posts"],
  moon: () => 0.86,
  daylight(c, lamps) {
    // Trees between the roof and the terrace, then the roof beyond them.
    longRoof(c, (panes) =>
      lamps.add(
        "roof",
        ...[300, 1000, 1700, 2400, 3100].map((x, i): Lamp => ({
          x,
          y: 600,
          reach: 420,
          power: 0.36,
          halo: 0,
          shine: (g) => {
            if (i > 0) return;
            for (const pane of panes) roofGlow(g, pane);
          },
        })),
      ),
    );
    // The garden between the roof and the terrace.
    hedgeFill(c, 1, plain, {
      pts: [
        [-20, 640],
        [FRAME.w + 20, 640],
        [FRAME.w + 20, RAIL.foot],
        [-20, RAIL.foot],
      ],
      side: -1,
      seed: 355,
      leaf: 13,
    });
    [
      [120, 330],
      [760, 260],
      [2780, 270],
      [3380, 350],
    ].forEach(([x, h], i) => {
      c.save();
      c.translate(x, 660);
      cypress(c, 1, plain, { h, side: -1, seed: 360 + i, tan: false });
      c.restore();
    });
    terraceFloor(c);
    balustrade(c);
    for (const x of POSTS) {
      const k = 1.02;
      const at = (g: Ctx, draw: () => void) => {
        g.save();
        g.translate(x, 800);
        g.scale(k, k);
        draw();
        g.restore();
      };
      castShade(
        c,
        (g) => {
          g.beginPath();
          g.ellipse(x, 806, 80, 10, 0, 0, TAU);
          g.fill();
        },
        10,
      );
      at(c, () => lampPost(c, k, plain, { side: -1, on: false, seed: 370 }));
      lamps.add("posts", {
        x,
        y: 800 - LAMP_GLOBE * k,
        reach: 620,
        pool: { x, y: 806, rx: 620, ry: 120 },
        power: 0.6,
        halo: 240,
        shine: (g) => at(g, () => lampGlobe(g, k, plain, -1, true)),
      });
    }
  },
};
