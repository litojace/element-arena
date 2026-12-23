/**
 * The Lancer's Court's floor and the walls it is sunk between
 * (lancers-court.ts): checkered marble with gold seams, a sun laid in its
 * middle, and what the prism lances did to it.
 */
import { FRAME } from "../vale-frame";
import { COURT_BOXES } from "../lancers-court-places";
import {
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { COURT, COURT_VIEW as V, LANES, offLane } from "./lancers-court-plan";
import { marbleAt, marbleBlock, marbleFloor } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import {
  EYE,
  airy,
  face,
  groundAt,
  inkAt,
  scaleAt,
  see,
} from "./promenade-view";

type Texel = [number, number, number, number];
const CLEAR: Texel = [0, 0, 0, 0];
/** This court has no runway down its middle. */
const NO_RUNWAY = -400;

/** A line `wide` across at distance `off`, softened by one texel's `reach`. */
const lineAt = (off: number, wide: number, reach: number) =>
  clamp01((wide + reach - Math.abs(off)) / Math.max(reach, 0.8)) *
  clamp01((wide * 2.4) / (wide + reach));

export function courtFloor(c: Ctx) {
  const from = V.horizon + EYE * scaleAt(COURT.back);
  marbleFloor(c, V, {
    runway: NO_RUNWAY,
    slab: 250,
    edge: COURT.half,
    from,
    // The Glare comes in over the east wall and lies across the floor.
    shine: (x, d) => {
      const across = Math.abs(x - 900 - (d - 1000) * 0.9) / 620;
      const k = clamp01(1 - across);
      return k * k * (3 - 2 * k) * 0.42;
    },
  });
  laidSun(c);
  laneScars(c);
  // The east wall's shade on the floor under it, and the north wall's.
  castShade(
    c,
    (g) => {
      const w = COURT.half;
      trace(g, [
        see(V, w, 0, COURT.back),
        see(V, w - 210, 0, COURT.back - 60),
        see(V, w - 210, 0, 600),
        see(V, w, 0, 600),
      ]);
      g.fill();
      trace(g, [
        see(V, -w, 0, COURT.back),
        see(V, w, 0, COURT.back),
        see(V, w, 0, COURT.back - 70),
        see(V, -w - 40, 0, COURT.back - 70),
      ]);
      g.fill();
    },
    9,
  );
}

/** A sun of rose and white marble in gold, let into the floor. */
function laidSun(c: Ctx) {
  const r1 = COURT.sun;
  texture(c, 700, 600, 2200, 300, 1.25, (px, py) => {
    const { x, d, s } = groundAt(V, px, py);
    const z = d - COURT.heart,
      r = Math.hypot(x, z);
    if (r > r1 + 12) return CLEAR;
    const reach = (1.25 / s) * (1 + Math.abs(z / (r + 1)) * (d / EYE - 1));
    const turn = (Math.atan2(x, z) / (Math.PI * 2) + 1) * 16;
    // Sixteen straight rays by turns long and short, each to a point.
    const aside = (turn % 1) - 0.5;
    const long = r1 * (Math.floor(turn) % 2 ? 0.92 : 0.7),
      hub = r1 * 0.26;
    const wide = 30 * (1 - (r - hub) / (long - hub));
    const inRay = r * Math.abs(Math.sin((aside * Math.PI) / 8)) < wide;
    const disc = r < hub;
    let col = marbleAt(x, z, 61, 0.2, PROM.marbleLit);
    if (disc)
      col = marbleAt(x, z, 63, 0.4, mix(PROM.gold, PROM.marbleLit, 0.4));
    else if (inRay) {
      const lit = aside > 0 ? 0.08 : -0.1;
      col = tone(marbleAt(x, z, 62, 0.6, mix(PROM.rose, PROM.gold, 0.35)), lit);
    }
    if (r > r1 * 0.94) col = marbleAt(x, z, 64, 0.7, PROM.roseDeep);
    for (const ring of [r1, r1 * 0.94, hub])
      col = mix(col, PROM.gold, lineAt(r - ring, 4, reach) * 0.95);
    const a = clamp01((r1 + 8 - r) / Math.max(4, reach));
    return [...airy(V, col, d), Math.round(a * 255)];
  });
}

/** Where the lances ran: a singed edge either side, worn bright between. */
function laneScars(c: Ctx) {
  const { y, h } = COURT_BOXES.lanes;
  texture(c, 0, y, FRAME.w, h, 2, (px, py) => {
    const { x, d } = groundAt(V, px, py);
    if (Math.abs(x) > COURT.half - 60) return CLEAR;
    let singe = 0;
    for (const slope of LANES) {
      const off = Math.abs(offLane(slope, x, d));
      const patchy = clamp01(fbm(x / 130, d / 130, 71, 3) * 2.6 - 0.75);
      singe = Math.max(singe, clamp01(1 - Math.abs(off - 1) * 5.5) * patchy);
    }
    return [92, 60, 40, Math.round(singe * 96)];
  });
}

/** The crossed lanes of light themselves, on the floor (a box of its own). */
export function lanesOfLight(c: Ctx) {
  const { x: bx, y: by, w, h } = COURT_BOXES.lanes;
  const n = PROM.prism.length;
  texture(c, 0, 0, w, h, 1.5, (px, py) => {
    const { x, d } = groundAt(V, bx + px, by + py);
    let col: RGB = PROM.white,
      a = 0;
    for (const slope of LANES) {
      const off = offLane(slope, x, d);
      const edge = clamp01((1 - Math.abs(off)) * 7);
      if (!edge) continue;
      // The colors lie side by side across it, white-hot down the middle.
      const at = ((off + 1) / 2) * n - 0.5;
      const i = Math.max(0, Math.min(n - 2, Math.floor(at)));
      const band = mix(PROM.prism[i], PROM.prism[i + 1], clamp01(at - i));
      const hot = clamp01(1 - Math.abs(off) * 2.2);
      const mine = mix(band, PROM.white, hot * 0.9);
      const flow = 0.78 + fbm(x / 210, d / 210, 73, 2) * 0.32;
      const k = edge * flow * 0.86;
      col = a ? mix(col, mine, k / (k + a)) : mine;
      a = Math.max(a, k);
    }
    const ends = clamp01((COURT.back - 60 - d) / 240);
    const sides =
      clamp01(px / 260) *
      clamp01((w - px) / 260) *
      clamp01((h - py) / 26 + 0.4);
    return [...col, Math.round(clamp01(a) * ends * sides * 255)];
  });
}

/** Dressed marble on a wall: `along` it and `up` it, `light` from -1 to 1. */
function wallAt(along: number, up: number, light: number, reach: number): RGB {
  const rows = [18, 62, 106, 124],
    row = rows.filter((r) => up > r).length;
  const long = 250,
    shift = (row % 2) * 0.5;
  const u = along / long + shift,
    id = hash01(Math.floor(u) * 3.7, row * 5.1);
  let col =
    row === 0 || row === 3
      ? marbleAt(along, up, 81, 0.6, mix(PROM.rose, PROM.marble, 0.25))
      : marbleAt(along, up, 82, id);
  if (row === 4) col = marbleAt(along, up, 83, 0.1, PROM.marbleLit);
  col = tone(col, light * 0.26 - (1 - up / COURT.deep) * 0.12);
  const seam =
    row === 1 || row === 2 ? (Math.min(u % 1, 1 - (u % 1)) + 1) % 1 : 1;
  const dark = Math.max(
    lineAt(seam * long, 2, reach),
    ...rows.map((r) => lineAt(up - r, 1.6, reach)),
  );
  col = mix(col, PROM.marbleDeep, dark * 0.5);
  col = mix(col, PROM.gold, lineAt(up - 115, 4, reach) * 0.85);
  return col;
}

/** The three walls round it, and the lip along their tops. */
export function courtWalls(c: Ctx) {
  const { half, back, deep } = COURT;
  const top = V.horizon + (EYE - deep) * scaleAt(back);
  texture(c, 0, top - 2, FRAME.w, FRAME.h - top, 1.25, (px, py) => {
    const out = Math.abs(px - V.vx) / half;
    const sb = scaleAt(back),
      side = px < V.vx ? -1 : 1;
    const s = Math.max(sb, out),
      d = 900 / s;
    const up = EYE - (py - V.horizon) / s;
    if (up < 0 || up > deep) return CLEAR;
    const onBack = out <= sb;
    // West wall: the light full on it. East wall: its back to the light.
    const light = onBack ? -0.25 : side < 0 ? 0.35 : -0.85;
    const along = onBack ? (px - V.vx) / sb + 5000 : d + 3000;
    return [...airy(V, wallAt(along, up, light, 1.25 / s), d), 255] as Texel;
  });
  // Its lip: the coping's top, lit, with an edge.
  const lip = 46;
  for (const side of [-1, 1])
    face(
      c,
      V,
      [
        [side * half, deep, 500],
        [side * half, deep, back],
        [side * (half + lip), deep, back + lip],
        [side * (half + lip), deep, 500],
      ],
      airy(V, side < 0 ? PROM.marbleLit : PROM.white, 1500),
      2,
    );
  face(
    c,
    V,
    [
      [-half, deep, back],
      [half, deep, back],
      [half + lip, deep, back + lip],
      [-half - lip, deep, back + lip],
    ],
    airy(V, PROM.white, back),
    1.6,
  );
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(...see(V, side * half, 0, back));
    c.lineTo(...see(V, side * half, 0, 500));
    inkAt(c, 1, 2);
    c.beginPath();
    c.moveTo(...see(V, side * half, 0, back));
    c.lineTo(...see(V, side * half, deep, back));
    inkAt(c, 1, 1.6);
  }
  c.beginPath();
  c.moveTo(...see(V, -half, 0, back));
  c.lineTo(...see(V, half, 0, back));
  inkAt(c, 1, 1.6);
}

/** The rim at the eye's own feet: long slabs, a gold line, a rounded lip. */
export function nearRim(c: Ctx) {
  const { w, h } = COURT_BOXES.rim;
  const slab = 450;
  c.save();
  c.translate(0, h);
  for (let i = 0; i * slab < w; i++)
    marbleBlock(c, 1, (col) => col, {
      x: (i + 0.5) * slab,
      y: 6,
      w: slab,
      h: h - 14,
      top: 0,
      seed: 90 + i,
    });
  c.restore();
  const lit = c.createLinearGradient(0, 8, 0, 26);
  lit.addColorStop(0, css(PROM.white, 0.95));
  lit.addColorStop(1, css(PROM.white, 0));
  c.fillStyle = lit;
  c.fillRect(0, 8, w, 18);
  c.fillStyle = css(PROM.gold);
  c.fillRect(0, 31, w, 6);
  c.fillStyle = css(PROM.goldLit);
  c.fillRect(0, 31, w, 2);
}
