/**
 * What is seen from high over Prism Promenade: a range of dark peaks, the one
 * small light over them, and the Promenade's long glass roof lit from inside
 * (the mirror garden's background, the trail's evening).
 */
import { PROMENADE_BOXES } from "../promenade-places";
import { FRAME } from "../vale-frame";
import {
  blob,
  clamp01,
  css,
  fbm,
  hash01,
  ink,
  mix,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { TAU } from "./promenade-props";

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
