/**
 * The jetty Tidefin's boat lands at, from Inkwell Gardens' quay
 * (gardens-hill.ts) out to the picture's foot: planks on piles, over the
 * dark lake.
 */
import {
  blob,
  castShade,
  css,
  fbm,
  grain,
  hash01,
  ink,
  rng,
  tone,
  trace,
  type Ctx,
} from "./brush";
import { timber, type Pt } from "./gardens-build";
import { QUAY, across, at, depthAt } from "./gardens-hill";
import { GARDEN } from "./gardens-palette";

/** Its sides on the ground, and how far out it reaches (past the foot). */
const LEFT = across(0.405, QUAY);
const RIGHT = across(0.482, QUAY);
const END = 0.68;
/** Its boards lie a step above the quay; the water is this far below it. */
const DECK = 8;
const WATER = -46;

const PLANKS = 15;

/** One board across the jetty, weathered, lit a little more at its near lip. */
function plank(c: Ctx, pts: readonly Pt[], seed: number) {
  const [a, b, d] = [pts[0], pts[1], pts[2]];
  const box = {
    x: Math.min(a[0], pts[3][0]) - 2,
    y: a[1],
    w: Math.max(b[0], d[0]) - Math.min(a[0], pts[3][0]) + 4,
    h: d[1] - a[1],
  };
  trace(c, pts);
  grain(c, box, 1, (x, y) => {
    const v = (y - box.y) / box.h;
    let col = tone(GARDEN.barkLit, (hash01(seed, 3) - 0.5) * 0.3 + v * 0.12);
    // The grain runs along the board; a dark knot or two in some.
    col = tone(col, (fbm(x / 70, y / 3, seed, 3) - 0.5) * 0.6);
    if (fbm(x / 26, y / 9, seed + 7, 2) > 0.74) col = tone(col, -0.28);
    return [...col, 255];
  });
  trace(c, pts);
  ink(c, 1.9, 0.8);
  // Two pegs at each end.
  c.fillStyle = css(GARDEN.timberDeep, 0.8);
  for (const t of [0.05, 0.95]) {
    c.beginPath();
    c.ellipse(box.x + box.w * t, box.y + box.h * 0.5, 3, 2, 0, 0, Math.PI * 2);
    c.fill();
  }
}

/** A pile standing in the water at (x, y), its top at `top`, rope round it. */
function pile(c: Ctx, x: number, y: number, top: number, w: number) {
  blob(c, x + w * 0.3, y, w * 1.5, w * 0.4, GARDEN.waterDeep, 0.8);
  timber(
    c,
    [
      [x - w / 2, top],
      [x + w / 2, top],
      [x + w / 2, y],
      [x - w / 2, y],
    ],
    2,
    0.1,
  );
  c.beginPath();
  c.ellipse(x, top, w / 2, w * 0.18, 0, 0, Math.PI * 2);
  c.fillStyle = css(GARDEN.timberLit);
  c.fill();
  ink(c, 2, 0.8);
  // A few turns of mooring rope.
  const h = w * 0.26,
    r = rng(Math.round(x));
  for (let i = 0; i < 3; i++) {
    const ry = top + w * 0.7 + i * h;
    c.beginPath();
    c.moveTo(x - w * 0.56, ry);
    c.quadraticCurveTo(x, ry + h * 1.1, x + w * 0.56, ry - r() * 2);
    c.quadraticCurveTo(x, ry + h * 2.2, x - w * 0.56, ry);
    c.closePath();
    c.fillStyle = css(tone(GARDEN.paperShade, -0.12 * i));
    c.fill();
    ink(c, 1.4, 0.7);
  }
}

/** The jetty's shade on the lake, to the right of the moon, broken by ripples. */
function shadeOnWater(c: Ctx) {
  const side = (x: number, y: number) => at(x, depthAt(y, WATER), WATER)[0];
  const from = at(0, QUAY, WATER)[1],
    to = at(0, END, WATER)[1];
  castShade(
    c,
    (s) => {
      for (let y = from; y < to; y += 3) {
        // It reaches farther out, and tears wider, the nearer the eye.
        const near = (y - from) / (to - from);
        const tear = (fbm(y / 7, 3, 61, 2) - 0.5) * (40 + near * 70);
        const x0 = side(LEFT, y),
          x1 = side(RIGHT, y) + 16 + near * 26 + tear;
        s.fillRect(x0, y, x1 - x0, 3.2);
      }
    },
    6,
  );
}

/**
 * Draw `paint` on the lake only: nothing on the jetty's boards (light on
 * the water, laid on after the scene).
 */
export function onWater(c: Ctx, paint: () => void) {
  const { width, height } = c.canvas;
  c.save();
  trace(c, [
    at(LEFT - 26, QUAY, DECK),
    at(RIGHT + 26, QUAY, DECK),
    at(RIGHT + 26, END, DECK),
    at(LEFT - 26, END, DECK),
  ]);
  c.rect(0, 0, width / c.getTransform().a, height / c.getTransform().d);
  c.clip("evenodd");
  paint();
  c.restore();
}

export function jetty(c: Ctx) {
  // Depth steps evenly by how tall a board shows, so none is a sliver.
  const y0 = at(0, QUAY - 0.004, DECK)[1],
    y1 = at(0, END, DECK)[1];
  shadeOnWater(c);
  for (const z of [0.9, 0.8, 0.72])
    for (const x of [LEFT, RIGHT]) {
      const [px, py] = at(x, z, WATER);
      pile(c, px, py, at(x, z, DECK + 34 * z)[1], 26 / z);
    }
  for (let i = 0; i < PLANKS; i++) {
    // Nearer boards show taller.
    const step = (t: number) => y0 + (y1 - y0) * (t * 0.72 + t * t * 0.28);
    const za = depthAt(step(i / PLANKS), DECK),
      zb = depthAt(step((i + 1) / PLANKS) - 2.2, DECK);
    const out = (hash01(i, 8) - 0.5) * 12;
    plank(
      c,
      [
        at(LEFT - 14 + out, za, DECK),
        at(RIGHT + 14 + out, za, DECK),
        at(RIGHT + 14 + out, zb, DECK),
        at(LEFT - 14 + out, zb, DECK),
      ],
      700 + i,
    );
  }
}
