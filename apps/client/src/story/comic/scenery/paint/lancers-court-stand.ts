/**
 * What stands round the Lancer's Court (lancers-court.ts): the gardens'
 * lawn, the colonnade north of it with its banners, the steps down, urns,
 * and crystal birds on the walls.
 */
import { FRAME } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  mix,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { COURT, COURT_VIEW as V, gardenAt } from "./lancers-court-plan";
import { ionicColumn, marbleAt, marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { cypress, flowerHeap, hedgeFill } from "./promenade-planting";
import { TAU, crystalStatue } from "./promenade-props";
import { EYE, airy, inkAt, scaleAt, see, stand } from "./promenade-view";

type Haze = (col: RGB) => RGB;

/** The colonnade: two rows of columns, ending east where the Atrium shows. */
const ROW = { front: 2480, rear: 2860, bay: 440, h: 760, r: 52 } as const;
const COLUMNS = [-9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3].map(
  (i) => (i + 0.5) * ROW.bay - ROW.bay,
);
const EAST_END = COLUMNS[COLUMNS.length - 1];
const { deep } = COURT;

/** Something standing on the gardens' ground, not on the court's floor. */
const standUp = (
  c: Ctx,
  x: number,
  d: number,
  draw: (s: number, haze: Haze) => void,
) =>
  stand(c, V, x, d, (s, haze) => {
    c.translate(0, -deep);
    draw(s, haze);
  });

/** Mown lawn, with a pale path before the colonnade. */
function lawn(c: Ctx) {
  const from = V.horizon + (EYE - deep) * scaleAt(3600);
  texture(c, 0, from, FRAME.w, FRAME.h - from, 1.5, (px, py) => {
    const { x, d, s } = gardenAt(px, py);
    const path =
      d > ROW.front - 150 && d < ROW.rear + 130 && x < EAST_END + 190;
    if (path) return airy(V, tone(marbleAt(x, d, 44, 0.3), -0.05), d);
    const stripe = Math.floor(x / 230) % 2 ? 0.08 : -0.05;
    let col = mix(PROM.hedge, PROM.hedgeLit, 0.3 + stripe);
    col = tone(col, (fbm(x / 240, d / 190, 71, 3) - 0.5) * 0.42);
    col = tone(
      col,
      (valueNoise(x / 6, d / 26, 73) - 0.5) * 0.4 * clamp01(s * 1.4),
    );
    return airy(V, col, d);
  });
}

/** Behind the colonnade: a clipped hedge and cypresses in its bays. */
function planting(c: Ctx) {
  for (const [i, x] of [
    -4000, -3560, -3020, -2500, -1960, -1500, -960, -470, 60, 560, 1010, 1700,
    3560, 3900, 4300, 4700,
  ].entries())
    standUp(c, x, 3500, (s, haze) =>
      cypress(c, s, haze, {
        h: 560 + ((i * 7) % 5) * 60,
        side: 1,
        tan: true,
        seed: 201 + i,
      }),
    );
  // (In lengths, so each has leaves enough.)
  const d = 3250,
    long = 620;
  for (let i = -8; i < 8; i++) {
    const at = (x: number, up: number) => see(V, x, deep + up, d);
    // The way to the Atrium's doors stays open.
    if (i * long > 1700 && i * long < 3000) continue;
    hedgeFill(c, 0.5, (col) => airy(V, col, d), {
      pts: [
        at(i * long, 0),
        at(i * long, 176),
        at((i + 1) * long + 4, 176),
        at((i + 1) * long + 4, 0),
      ],
      side: 1,
      seed: 230 + i,
      tan: true,
      leaf: 3.4,
    });
  }
}

/** A long cloth between two columns, its folds, two tails, a gold sun. */
function banner(c: Ctx, s: number, haze: Haze, cloth: RGB, seed: number) {
  const w = 84,
    long = 330;
  const sway = (y: number) => Math.sin(y / 120 + seed) * 7 * (y / long);
  c.beginPath();
  c.moveTo(-w, 0);
  c.lineTo(w, 0);
  for (let y = 0; y <= long; y += 22) c.lineTo(w + sway(y), y);
  c.lineTo(sway(long), long - 56);
  for (let y = long; y >= 0; y -= 22) c.lineTo(-w + sway(y), y);
  c.closePath();
  const path = () => inkAt(c, s, 1.8);
  grain(c, { x: -w - 10, y: 0, w: w * 2 + 20, h: long }, 2, (x, y) => {
    const u = (x - sway(y)) / w;
    // Folds open toward the foot; it hangs in the beam's shade at the top.
    const fold = Math.sin(u * 7.4 + seed + Math.sin(y / 90) * 0.5);
    const light = fold * 0.17 * (0.55 + y / long) + u * 0.07;
    const hem = Math.abs(u) > 0.86 ? 1 : 0;
    const col = mix(cloth, PROM.goldLit, hem * 0.8);
    return haze(tone(col, light - 0.3 * clamp01(1 - y / 60)));
  });
  path();
  const cy = 142;
  c.fillStyle = css(haze(PROM.goldLit));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    trace(c, [
      [Math.cos(a - 0.13) * 27 + sway(cy), cy + Math.sin(a - 0.13) * 27],
      [Math.cos(a) * 46 + sway(cy), cy + Math.sin(a) * 46],
      [Math.cos(a + 0.13) * 27 + sway(cy), cy + Math.sin(a + 0.13) * 27],
    ]);
    c.fill();
  }
  c.beginPath();
  c.arc(sway(cy), cy, 22, 0, TAU);
  c.fill();
  inkAt(c, s, 1.2, 0.6);
}

/** What the columns carry: architrave, a frieze of gold suns, a cornice. */
function entablature(c: Ctx, s: number, haze: Haze) {
  const x0 = COLUMNS[0] - 100,
    x1 = EAST_END + 92;
  const mid = (x0 + x1) / 2,
    w = x1 - x0;
  // Built up from the capitals; each course a little out over the last.
  const course = (y: number, h: number, out: number, seed: number) =>
    marbleBlock(c, s, haze, { x: mid, y, w: w + out, h, top: 0, seed });
  const top = -ROW.h;
  course(top, 40, 0, 251);
  c.fillStyle = css(haze(PROM.gold));
  c.fillRect(x0, top - 48, w, 9);
  course(top - 48, 54, 0, 252);
  for (const x of COLUMNS) {
    for (const at of [x, x + ROW.bay / 2]) {
      if (at > x1 - 30) continue;
      c.beginPath();
      c.arc(at, top - 75, at === x ? 19 : 12, 0, TAU);
      c.fillStyle = css(haze(at === x ? PROM.gold : PROM.goldLit));
      c.fill();
      inkAt(c, s, 1.2, 0.7);
      c.beginPath();
      c.arc(at + 5, top - 80, at === x ? 8 : 4, 0, TAU);
      c.fillStyle = css(haze(PROM.goldLit), 0.9);
      c.fill();
    }
  }
  course(top - 102, 14, 20, 253);
  // Teeth under the cornice, each with its shade.
  for (let x = x0; x < x1; x += 34) {
    c.fillStyle = css(haze(tone(PROM.marbleShade, -0.1)));
    c.fillRect(x + 17, top - 116, 17, 13);
  }
  course(top - 116, 30, 56, 254);
  c.fillStyle = css(haze(PROM.white), 0.75);
  c.fillRect(x0 - 26, top - 146, w + 52, 7);
}

function colonnade(c: Ctx) {
  const shade = (d: number, r: number) =>
    castShade(
      c,
      (g) => {
        for (const x of COLUMNS) {
          const [px, py] = see(V, x - r, deep, d - 24);
          g.beginPath();
          g.ellipse(px, py, r * 2.3 * scaleAt(d), 4, 0, 0, TAU);
          g.fill();
        }
      },
      4,
    );
  const row = (d: number, seed: number) =>
    COLUMNS.forEach((x, i) =>
      standUp(c, x, d, (s, haze) =>
        ionicColumn(c, s, haze, {
          h: ROW.h,
          r: ROW.r,
          side: 1,
          seed: seed + i,
        }),
      ),
    );
  shade(ROW.rear, ROW.r);
  row(ROW.rear, 260);
  shade(ROW.front, ROW.r);
  // Banners in every other bay, two cloths by turns; the way in stays open.
  COLUMNS.slice(0, -1).forEach((x, i) => {
    const at = x + ROW.bay / 2;
    if (i % 2 || Math.abs(at) < ROW.bay / 2) return;
    standUp(c, at, ROW.front + 10, (s, haze) => {
      c.translate(0, -ROW.h);
      banner(c, s, haze, PROM.curtains[i % 4 ? 3 : 0], i);
    });
  });
  row(ROW.front, 280);
  standUp(c, 0, ROW.front - 6, (s, haze) => entablature(c, s, haze));
}

/** Four steps down through the north wall, and an urn of flowers each side. */
function steps(c: Ctx) {
  const n = 4,
    rise = deep / n,
    tread = 74;
  for (let i = 1; i < n; i++) {
    const h = deep - rise * i,
      d = COURT.back - tread * i,
      s = scaleAt(d);
    // The tread, as deep as the eye sees it over this step's front.
    const top = ((EYE - h) * (s - scaleAt(d + tread))) / s;
    stand(c, V, 0, d, (scale, haze) =>
      marbleBlock(c, scale, haze, {
        x: 0,
        y: 0,
        w: COURT.steps * 2,
        h,
        top,
        seed: 300 + i,
      }),
    );
  }
  for (const side of [-1, 1])
    stand(c, V, side * (COURT.steps + 74), COURT.back - 190, (s, haze) => {
      marbleBlock(c, s, haze, {
        x: 0,
        y: 0,
        w: 150,
        h: deep + 14,
        top: 10,
        seed: 310 + side,
      });
      c.fillStyle = css(haze(PROM.gold));
      c.fillRect(-80, -deep - 14, 160, 9);
      c.translate(0, -deep - 22);
      flowerHeap(c, s, haze, {
        x: 0,
        y: -92,
        w: 170,
        h: 92,
        n: 40,
        seed: 320 + side,
      });
      turned(c, s, {
        y0: 0,
        y1: -96,
        half: (t) =>
          24 + 44 * clamp01(t * 1.5 - 0.3) ** 0.7 + (t < 0.12 ? 14 : 0),
        side: 1,
        seed: 330 + side,
        haze,
      });
    });
}

/** Crystal birds keeping watch along both walls. */
function birds(c: Ctx) {
  for (const side of [-1, 1])
    for (const [i, d] of [1760, 1200].entries())
      standUp(c, side * (COURT.half + 130), d, (s, haze) =>
        crystalStatue(c, s, haze, {
          side: -side,
          seed: 340 + i * 2 + side,
          tint: i * 2 + (side > 0 ? 1 : 0),
        }),
      );
}

/** The gardens and the colonnade: what the court's walls stand before. */
export function aroundCourt(c: Ctx) {
  lawn(c);
  planting(c);
  colonnade(c);
}
/** What stands on its walls and leads down into it. */
export function onCourt(c: Ctx) {
  steps(c);
  birds(c);
}
