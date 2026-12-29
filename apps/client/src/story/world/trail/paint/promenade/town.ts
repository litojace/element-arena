/**
 * What lies behind the Promenade: mown lawn in stripes, the rest of the
 * town's glass roofs along its far side in one long row, cypresses among
 * them, and the clipped hedge that edges the boulevard.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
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
} from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { cypress } from "../../../../comic/scenery/paint/promenade-planting";
import { HORIZON_Y, nearness } from "../trail-camera";
import type { Burner } from "../stand";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import { edgesAt, LEAN } from "./way";

/** Where the far lawn starts, under the row of roofs. */
export const LAWN_FROM = HORIZON_Y + 52;

/** The lawn, from the town's row down past the picture's foot. */
export function lawn(c: Ctx, w: number, haze: RGB) {
  texture(c, 0, LAWN_FROM, w, SHOWN_H + 8 - LAWN_FROM, 1.6, (x, y) => {
    const near = nearness(y);
    // Mown to and fro: bands that deepen toward the eye.
    const band = Math.floor(Math.log2(0.09 + near) * 5.2);
    let col = mix(PROM.hedge, PROM.hedgeLit, 0.34 + (band % 2 ? 0.13 : -0.05));
    col = tone(col, (fbm(x / 130, y / 34, 71, 3) - 0.5) * 0.34);
    // Blades: finer far off, coarser near, never drawn out into streaks.
    const blade =
      valueNoise(x / 1.7, y / 3.4, 73) * (1 - near) +
      valueNoise(x / 3.6, y / 8, 74) * near;
    col = tone(col, (blade - 0.5) * (0.14 + near * 0.3));
    return [...mix(col, haze, 0.62 * (1 - near) ** 2.6), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** A far house's width, before its own size. */
const HOUSE_W = 96;
/** What a far house's windows show with its lamps lit. */
const HOME = ["rgba(255,214,130,0.92)", "rgba(240,158,82,0.86)"] as const;

/** One far glasshouse, its curtained wall and gable, `k` big. Its windows
 *  shine when `burner` lights them; here and there nobody is in. */
function farHouse(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  i: number,
  air: (col: RGB) => RGB,
  burner?: Burner,
) {
  const w = HOUSE_W * k,
    h = 26 * k,
    gable = 17 * k;
  const cloth = PROM.curtains[i % PROM.curtains.length];
  c.fillStyle = css(air(PROM.marbleMid));
  c.fillRect(x, y - 5 * k, w, 5 * k);
  c.fillStyle = css(air(tone(cloth, -0.04)));
  c.fillRect(x, y - h, w, h - 5 * k);
  const panes = 6;
  for (let p = 0; p < panes; p++) {
    c.fillStyle = css(air(tone(cloth, hash01(p, i) * 0.24 - 0.08)));
    c.fillRect(
      x + (p * w) / panes + 1.2,
      y - h + 6 * k,
      w / panes - 2.4,
      h - 11 * k,
    );
    c.fillStyle = css(air(PROM.glass));
    c.fillRect(x + (p * w) / panes + 1.2, y - h + 1, w / panes - 2.4, 4.4 * k);
  }
  c.beginPath();
  c.rect(x, y - h, w, h);
  ink(c, 1.1, 0.34);
  trace(c, [
    [x - 3, y - h],
    [x + w + 3, y - h],
    [x + w / 2, y - h - gable],
  ]);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, css(air(PROM.glassDeep)));
  g.addColorStop(1, css(air(mix(PROM.glass, PROM.white, 0.6))));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.1, 0.4);
  c.fillStyle = css(air(PROM.gold));
  c.fillRect(x - 3, y - h - 1.6, w + 6, 2.4);
  if (hash01(i, 12) < 0.22) return;
  burner?.light({
    x: x + w / 2,
    y: y - h / 2,
    reach: 0,
    power: 0.3,
    halo: 60 * k,
    pool: { x: x + w / 2, y: y + 4, rx: 74 * k, ry: 13 * k },
    shine: (to) => {
      const lit = to.createLinearGradient(0, y - h, 0, y);
      HOME.forEach((col, at) => lit.addColorStop(at, col));
      to.fillStyle = lit;
      for (let p = 0; p < panes; p++)
        to.fillRect(
          x + (p * w) / panes + 1.8,
          y - h + 1.6,
          w / panes - 3.6,
          h - 7 * k,
        );
      to.fillStyle = "rgba(255,206,120,0.4)";
      trace(to, [
        [x + 4, y - h - 2],
        [x + w - 4, y - h - 2],
        [x + w / 2, y - h - gable + 2.4],
      ]);
      to.fill();
    },
  });
}

/**
 * The town's far side: house after house joined by a low glass gallery,
 * cypresses standing behind it, the whole length of the trail. No house
 * stands `behind` the hall and its rainbow, which would show half of it.
 */
export function townRow(
  c: Ctx,
  w: number,
  haze: RGB,
  { burner, behind }: { burner?: Burner; behind?: { x0: number; x1: number } },
) {
  const air = (col: RGB) => mix(col, haze, 0.46);
  const foot = LAWN_FROM + 3;
  const step = 212;
  for (let i = 0; i * 34 < w + 40; i++) {
    if (hash01(i, 5) < 0.34) continue;
    c.save();
    c.translate(i * 34 + hash01(i, 6) * 18, foot - 6);
    c.scale(0.12, 0.12);
    cypress(c, 0.12, (col) => mix(col, haze, 0.52), {
      h: 420 + hash01(i, 7) * 190,
      side: 1,
      seed: 80 + i,
      tan: true,
    });
    c.restore();
  }
  // The gallery: its glass roof over a colonnade, from end to end.
  c.fillStyle = css(air(tone(PROM.marbleShade, -0.02)));
  c.fillRect(0, foot - 17, w, 17);
  c.fillStyle = css(air(PROM.marbleLit));
  for (let x = 2; x < w; x += 10) c.fillRect(x, foot - 16, 3, 16);
  c.fillStyle = css(air(PROM.glass));
  c.fillRect(0, foot - 24, w, 8);
  c.fillStyle = css(air(PROM.gold));
  c.fillRect(0, foot - 17, w, 1.8);
  c.beginPath();
  c.moveTo(0, foot - 24);
  c.lineTo(w, foot - 24);
  ink(c, 1.1, 0.36);
  for (let i = 0; i * step < w + step; i++) {
    const x = i * step - 60 + (hash01(i, 9) - 0.5) * 50,
      k = 1.02 + hash01(i, 10) * 0.2;
    if (behind && x < behind.x1 && x + HOUSE_W * k > behind.x0) continue;
    farHouse(c, x, foot, k, i, air, burner);
  }
  // The air thickens low over the far grass.
  const mist = c.createLinearGradient(0, foot - 30, 0, foot + 26);
  mist.addColorStop(0, css(haze, 0));
  mist.addColorStop(0.55, css(haze, 0.34));
  mist.addColorStop(1, css(haze, 0));
  c.fillStyle = mist;
  c.fillRect(0, foot - 30, w, 56);
  // They stand in the grass, not on it.
  c.fillStyle = css(mix(PROM.hedgeDeep, haze, 0.4), 0.5);
  c.fillRect(0, foot - 1, w, 2.6);
}

/** The long canal in the lawn: its middle, and half its breadth. */
const CANAL = { y: 432, half: 13 } as const;

/**
 * The canal between the boulevard and the town, straight from the gate's
 * end to the hall's: still water holding the sky (`above` its color
 * overhead), in a pale marble rim.
 */
export function canal(
  c: Ctx,
  {
    from,
    to,
    above,
    below,
  }: { from: number; to: number; above: RGB; below: RGB },
) {
  const { y, half } = CANAL;
  const lean = half * LEAN;
  const shape = (o: number, dy = 0) =>
    trace(c, [
      [from - lean - o, y + half + o * 0.5 + dy],
      [from + lean - o, y - half - o * 0.5 + dy],
      [to + lean + o, y - half - o * 0.5 + dy],
      [to - lean + o, y + half + o * 0.5 + dy],
    ]);
  shape(9, 3);
  c.fillStyle = css(PROM.hedgeDeep, 0.35);
  c.fill();
  shape(9);
  c.fillStyle = css(PROM.marble);
  c.fill();
  ink(c, 1.4, 0.5);
  shape(0);
  grain(
    c,
    { x: from - 20, y: y - half, w: to - from + 40, h: half * 2 },
    1.2,
    (x, py) => {
      const v = (py - y + half) / (half * 2);
      const ripple = fbm(x / 60, py / 2.4, 83, 3) - 0.5;
      const held = mix(below, above, clamp01(v * 0.9 + ripple * 0.7));
      return mix(held, PROM.waterDeep, v < 0.14 ? 0.42 : 0.16);
    },
  );
  shape(0);
  ink(c, 1.3, 0.55);
}

/** The hedge's height, its flat top's depth, and a leaf's size. */
const HEDGE = { tall: 21, deep: 9, leaf: 2.5 } as const;

/**
 * The clipped hedge along the paving's far edge, one length from end to
 * end: dark within, small leaves over it, its flat top in the light.
 */
export function hedge(c: Ctx, frame: TrailFrame, from: number, to: number) {
  const { bends } = frame.layout;
  const { tall, deep, leaf } = HEDGE;
  const foot = (x: number) => edgesAt(bends, x).far - 1;
  const top = tall + deep;
  const body = () => {
    c.beginPath();
    for (let x = from; x < to; x += 12) c.lineTo(x, foot(x));
    c.lineTo(to, foot(to));
    c.lineTo(to, foot(to) - top);
    for (let x = to; x > from; x -= 3.4)
      c.lineTo(x, foot(x) - top + (hash01(Math.round(x), 91) - 0.5) * 2.6);
    c.lineTo(from, foot(from) - top);
    c.closePath();
  };
  body();
  c.fillStyle = css(PROM.hedgeDeep);
  c.fill();
  ink(c, 1.8, 0.62);
  const r = rng(97);
  const leaves = Math.round(((to - from) * top) / (leaf * leaf * 0.62));
  for (let i = 0; i < leaves; i++) {
    const x = from + leaf + r() * (to - from - leaf * 2),
      up = leaf * 0.6 + r() * (top - leaf * 0.9);
    const drift = fbm(x / 21, up / 9, 98, 3) - 0.5;
    // Its top is lit from above; its side darkens toward the ground.
    const light =
      up > tall ? 0.78 + drift * 0.7 : 0.2 + (up / tall) * 0.34 + drift * 0.9;
    const k = clamp01(light + (r() - 0.5) * 0.26);
    let col = mix(PROM.hedgeDeep, PROM.hedge, clamp01(k * 1.6));
    col = mix(col, PROM.hedgeLit, clamp01(k * 2 - 1) * 0.9);
    // Weeks of the Glare have tanned it here and there.
    col = mix(col, PROM.leafTan, clamp01(drift * 2.4 - 0.2) * 0.5);
    c.beginPath();
    c.ellipse(
      x,
      foot(x) - up,
      leaf * (0.6 + r() * 0.4),
      leaf * 0.42,
      r() * Math.PI,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(col);
    c.fill();
  }
}

/** The boulevard's kerb toward us, and the bed of flowers below it. */
export function kerb(c: Ctx, frame: TrailFrame, from: number, to: number) {
  const { bends } = frame.layout;
  const edge = (x: number) => edgesAt(bends, x).near;
  const strip = (y0: number, y1: number) => {
    c.beginPath();
    for (let x = from; x <= to; x += 24) c.lineTo(x, edge(x) + y0);
    for (let x = to; x >= from; x -= 24) c.lineTo(x, edge(x) + y1);
    c.closePath();
  };
  strip(8, 16);
  c.fillStyle = css(PROM.hedgeDeep, 0.45);
  c.fill();
  strip(-1, 10);
  grain(c, { x: from, y: edge(from) - 24, w: to - from, h: 60 }, 1.4, (x, y) =>
    tone(
      mix(PROM.marbleShade, PROM.marbleMid, 0.45),
      (fbm(x / 14, y / 5, 47, 3) - 0.5) * 0.34 -
        (Math.abs((((x / 74) % 1) + 1) % 1) < 0.02 ? 0.3 : 0),
    ),
  );
  strip(-1, 10);
  ink(c, 1.5, 0.6);
  strip(-2.6, -0.6);
  c.fillStyle = css(PROM.gold);
  c.fill();
}
