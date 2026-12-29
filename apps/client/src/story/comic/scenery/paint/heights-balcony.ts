/**
 * The Nest's balcony at sunrise (chapter 4, panel 14): the marble deck and
 * its balustrade in front, the dream airship come alongside on the left,
 * and Dozy Heights small behind them, its own wide view seen from further
 * off. The sky is a picture of its own.
 */
import { SHIP_SIDE } from "../../backdrops/dozy-heights-ground";
import { FRAME, HORIZON } from "../vale-frame";
import { bloom, css, hex, ink, mix, pen, type Ctx } from "./brush";
import { balloon, onBalloon, rope, type Balloon } from "./heights-balloon";
import { duskShade, form, nightfall, solid } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { baluster, newel } from "./heights-nest";
import { cotton } from "./cloud-sea";

import { wheel } from "./heights-wheel";
import { wideMid } from "./heights-wide";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The town seen from the Nest: how small, and where its middle comes. */
const TOWN = { size: 0.74, from: 1840, to: 2050 } as const;
/** How dim night lies on it, as over the Nest's own. */
const NIGHT_DIM = 0.24;
/** A cold white. */
const GLARE = hex("#f2f7ff");
/** The deck's back edge, level, and the round of its left end. */
export const BALCONY = { back: 716, left: 1300, round: 330 } as const;
const RAIL = { up: 104, size: 1.1, gap: 40 } as const;
/** The ship: where its bow touches, its deck's line, its keel. */
const SHIP = { stern: 560, bow: 1352, deck: 742, keel: 872 } as const;
const BALLOON: Balloon = { x: 900, y: 128, rx: 500, ry: 300 };
/** Where Skye stands, its paws on the wheel (picture units). */
export const HELM = { x: 1020, y: SHIP.deck + 4 } as const;

/**
 * The ship's near side as a picture of its own: a prop that covers the feet
 * of whoever is aboard, where SHIP_SIDE says it lies in the balcony's.
 */
export function nearSide(c: Ctx, light: HeightsLight) {
  c.save();
  c.translate(-SHIP_SIDE.x, -SHIP_SIDE.y);
  hull(c, light);
  // The balcony's end is nearer still.
  c.globalCompositeOperation = "destination-out";
  deckPath(c);
  c.fill();
  c.restore();
}

/** Behind the balcony: the town, waking. */
export function townFromNest(c: Ctx, light: HeightsLight) {
  c.save();
  c.translate(TOWN.to - TOWN.from * TOWN.size, HY * (1 - TOWN.size));
  c.scale(TOWN.size, TOWN.size);
  wideMid(c, light, true);
  c.restore();
}

/** The balcony and the ship at it: the picture's front. */
export function balcony(c: Ctx, light: HeightsLight) {
  ship(c, light);
  deck(c, light);
  rail(c, light);
}

/** The balcony by night, nobody moored at it. */
export function balconyAtNight(c: Ctx, light: HeightsLight) {
  deck(c, light);
  rail(c, light);
  nightfall(c, W, H, NIGHT_DIM);
}

/** The light that doesn't set, far out on the horizon: no moon, no star. */
export const GLARE_BOX = { w: 420, h: 220 } as const;
export function glare(c: Ctx) {
  const x = GLARE_BOX.w / 2,
    y = GLARE_BOX.h * 0.56;
  bloom(c, x, y, 200, 90, GLARE, 0.4);
  bloom(c, x, y, 90, 46, GLARE, 0.65);
  // It lies along the edge of the world, and on the clouds before it.
  bloom(c, x, y, 205, 7, GLARE, 0.9);
  bloom(c, x, y + 30, 120, 9, GLARE, 0.35);
  bloom(c, x, y, 30, 20, GLARE, 1);
  bloom(c, x, y, 16, 11, [255, 255, 255], 1);
}

/** The deck's outline: a round left end, then straight on, out of frame. */
const deckPath = (p: Ctx) => {
  const { back, left, round } = BALCONY;
  p.beginPath();
  p.moveTo(W + 20, back);
  p.lineTo(left + round, back);
  p.bezierCurveTo(left + 90, back, left, back + 46, left, back + 104);
  p.bezierCurveTo(left, back + 150, left + 60, H + 10, left + 150, H + 20);
  p.lineTo(W + 20, H + 20);
  p.closePath();
};

function deck(c: Ctx, light: HeightsLight) {
  const { back, left } = BALCONY;
  form(
    c,
    deckPath,
    { x: left, y: back, w: W - left, h: H - back },
    HEIGHTS.marble,
    light,
    { grain: 0.2, round: 0.35, seed: 81, line: 2.4 },
  );
  c.save();
  deckPath(c);
  c.clip();
  // Slabs: seams that open toward the eye, and two along the edge.
  c.strokeStyle = css(HEIGHTS.gold, 0.6);
  c.lineWidth = pen(2.8);
  for (let i = -9; i <= 14; i++) {
    c.beginPath();
    c.moveTo(W / 2 + i * 170, back);
    c.lineTo(W / 2 + i * 236, H + 20);
    c.stroke();
  }
  for (const y of [back + 40, back + 112]) {
    c.beginPath();
    c.moveTo(left, y);
    c.lineTo(W, y);
    c.stroke();
  }
  // The rail's shade falls toward the eye, away from the sun behind it.
  duskShade(c, (s) => {
    s.beginPath();
    s.rect(left + 300, back + 14, W, 12);
    s.fill();
  });
  c.restore();
  // A gold lip round its edge, where the ship lands.
  c.save();
  deckPath(c);
  c.clip();
  deckPath(c);
  c.strokeStyle = css(lit(HEIGHTS.gold, 0.2, light));
  c.lineWidth = pen(18);
  c.stroke();
  c.restore();
}

/** Along the back; open at its left end, where one steps off a ship. */
function rail(c: Ctx, light: HeightsLight) {
  const y = BALCONY.back + 12,
    x0 = BALCONY.left + BALCONY.round + 30;
  const { up, size, gap } = RAIL;
  const n = Math.ceil((W - x0) / gap);
  for (let i = 1; i <= n; i++)
    if (i % 7) baluster(c, x0 + i * gap, y, up, size, light);
  const bar = (top: number, tall: number, col: typeof HEIGHTS.gold) =>
    solid(
      c,
      [
        [x0, y - top],
        [W + 20, y - top],
        [W + 20, y - top + tall],
        [x0, y - top + tall],
      ],
      col,
      light,
      { line: 2, grain: 0.3, round: 0.3, seed: 83 },
    );
  bar(up, 14, mix(HEIGHTS.marble, HEIGHTS.cream, 0.3));
  bar(up - 14, 5, HEIGHTS.gold);
  for (let i = 0; i <= n; i += 7) newel(c, x0 + i * gap, y, up, size, light);
}

/** The airship: its balloon, the ropes to it, a round wooden hull. */
function ship(c: Ctx, light: HeightsLight) {
  const { stern, bow, deck: y } = SHIP;
  const railAt = (t: number): [number, number] => [
    stern + (bow - stern) * t,
    y - 26 + 44 * 4 * t * (1 - t) * 0.5 - 52,
  ];
  for (const [u, t] of [
    [-0.55, 0.06],
    [-0.24, 0.34],
    [0.24, 0.63],
    [0.55, 0.93],
  ])
    rope(c, onBalloon(BALLOON, u, 0.84), railAt(t), 6, light);
  balloon(c, BALLOON, light, -0.45);
  // Its far rail, then who steers stands before it.
  shipRail(c, railAt, 14, light, 0.35);
  wheel(c, HELM.x + 74, HELM.y - 6, 58, light);
  hull(c, light);
}

/** Its near side, up to the gunwale: over the feet of whoever is aboard. */
function hull(c: Ctx, light: HeightsLight) {
  const { stern, bow, deck: y, keel } = SHIP;
  const side = (p: Ctx) => {
    p.beginPath();
    p.moveTo(stern, y - 26);
    p.quadraticCurveTo((stern + bow) / 2, y + 22, bow, y - 30);
    p.bezierCurveTo(bow - 24, y + 50, bow - 150, keel, bow - 330, keel);
    p.lineTo(stern + 230, keel);
    p.bezierCurveTo(stern + 90, keel, stern + 14, y + 60, stern, y - 26);
    p.closePath();
  };
  form(
    c,
    side,
    { x: stern, y: y - 30, w: bow - stern, h: keel - y + 30 },
    HEIGHTS.wood,
    light,
    {
      wood: 0,
      grain: 0.9,
      line: 3,
      lineAlpha: 0.9,
      seed: 85,
      pattern: (p) => {
        // Its strakes follow the sheer.
        for (let k = 1; k < 5; k++) {
          const d = k * 27;
          p.beginPath();
          p.moveTo(stern - 10, y - 26 + d * 0.9);
          p.quadraticCurveTo(
            (stern + bow) / 2,
            y + 22 + d,
            bow + 10,
            y - 30 + d * 0.8,
          );
          ink(p, 2.2, 0.55);
        }
      },
    },
  );
  // A gold band under the gunwale, and pillows for fenders at its bow.
  c.beginPath();
  c.moveTo(stern + 3, y - 14);
  c.quadraticCurveTo((stern + bow) / 2, y + 34, bow - 3, y - 18);
  ink(c, 13, 0.7);
  c.lineWidth = pen(9);
  c.strokeStyle = css(lit(HEIGHTS.gold, 0.25, light));
  c.stroke();
  // It hangs in the cloud's own top.
  for (const [x, s] of [
    [stern + 40, 62],
    [stern + 250, 74],
    [stern + 480, 80],
    [stern + 680, 66],
  ])
    cotton(c, x, keel + 62, s * 1.25, x, light, 0.9);
  bloom(c, stern + 380, keel, 420, 40, light.haze, 0.25);
}

/** A low rail of turned posts along the ship, `n` of them. */
function shipRail(
  c: Ctx,
  at: (t: number) => [number, number],
  n: number,
  light: HeightsLight,
  far: number,
) {
  for (let i = 0; i <= n; i++) {
    const [x, y] = at(i / n);
    solid(
      c,
      [
        [x - 5, y],
        [x + 5, y],
        [x + 5, y + 70],
        [x - 5, y + 70],
      ],
      HEIGHTS.wood,
      light,
      { line: 1.8, wood: "upright", far, seed: i },
    );
  }
  const top = Array.from({ length: 25 }, (_, i) => at(i / 24));
  solid(
    c,
    [...top, ...top.map(([x, y]) => [x, y + 13] as [number, number]).reverse()],
    HEIGHTS.woodLit,
    light,
    { line: 2, wood: 0, far: far * 0.6, seed: 86 },
  );
}
