/**
 * Things of the comic's that rest in the trail's ground, not on it: a
 * rowboat the tide left, its keel sunk in the sand, and the seedlings'
 * pots, standing in the tide. Each is cut where the ground covers it; what
 * the ground does about it (shade, foam) is drawn at the trail's own size.
 */
import {
  castShade,
  css,
  fbm,
  mix,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { seedling } from "../../../../comic/scenery/paint/shallows-reeds";
import { boards } from "../../../../comic/scenery/paint/shallows-wood";
import { rowboat } from "../../../../comic/scenery/paint/shallows-village";
import type { Stand } from "../stand";
import { ART_BOXES, SHALLOWS_SHAPES } from "./shapes";
import { foamLine, ripples } from "./shore";

/** The boat in its box (ART_BOXES): its middle, length, and how deep its
 *  keel lies under the sand's line. */
const BOAT = { x: 130, sand: 86, long: 220, sunk: 13 } as const;

/** The boat lying where the tide left it, sand banked along its keel. */
export function beachedBoat(c: Ctx, seed: number) {
  const { x, sand, long, sunk } = BOAT;
  /** The sand's line along the hull: nearer us, so lower, amidships. */
  const lineAt = (px: number) =>
    sand -
    7 * ((px - x) / (long * 0.4)) ** 2 +
    (fbm(px / 9, 1, seed, 2) - 0.5) * 5;
  const along = Array.from({ length: 45 }, (_, i) => x + (i / 44 - 0.5) * long);
  c.save();
  c.beginPath();
  c.moveTo(x - long, -200);
  c.lineTo(x - long, lineAt(along[0]));
  for (const px of along) c.lineTo(px, lineAt(px));
  c.lineTo(x + long, lineAt(along[44]));
  c.lineTo(x + long, -200);
  c.closePath();
  c.clip();
  rowboat(c, x, sand + sunk, long, {
    band: SHALLOWS.paintCoral,
    tilt: 0.05,
    seed,
  });
  c.restore();
}

/** The shade under its sides, touching the hull, and off to the east. */
export function boatShade(c: Ctx, s: Stand) {
  const w = SHALLOWS_SHAPES.rowboat.w * s.k;
  castShade(
    c,
    (g) => {
      for (const [dx, up, rx, ry] of [
        [0.03, 2.8, 0.41, 5],
        [0.15, 2.4, 0.45, 4],
      ] as const) {
        g.beginPath();
        g.ellipse(
          s.x + dx * w,
          s.y - up * s.k,
          rx * w,
          ry * s.k,
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    },
    3,
  );
}

/** The sand the tide banked against the hull, over the line it is cut at. */
export function sandBank(c: Ctx, s: Stand) {
  const w = SHALLOWS_SHAPES.rowboat.w * s.k;
  const N = 40;
  const foot = (i: number) => (i / N - 0.5) * 2;
  const x = (i: number) => s.x + foot(i) * w * 0.4;
  const y = (i: number) => s.y - (1.6 + 2.6 * foot(i) ** 2) * s.k;
  c.beginPath();
  for (let i = 0; i <= N; i++) {
    const high = (1 - foot(i) ** 2) * (0.3 + 2.4 * fbm(i / 5, 3, s.seed, 2));
    c.lineTo(x(i), y(i) - high * s.k);
  }
  for (let i = N; i >= 0; i--) c.lineTo(x(i), y(i));
  c.closePath();
  const g = c.createLinearGradient(0, s.y - 5 * s.k, 0, s.y + s.k);
  g.addColorStop(0, css(tone(SHALLOWS.sandDry, 0.06)));
  g.addColorStop(1, css(SHALLOWS.sandDeep));
  c.fillStyle = g;
  c.fill();
}

/** Where the lamp's post stands in its box, from the box's middle. */
const POST_X =
  (40 - (ART_BOXES.lampPost.x + ART_BOXES.lampPost.w / 2)) /
  ART_BOXES.lampPost.w;

/** The timber the post is let into, and the dark under it, going east. */
export function lampFoot(c: Ctx, s: Stand) {
  const x = s.x + POST_X * SHALLOWS_SHAPES.lampPost.w * s.k,
    y = s.y,
    half = 7.5 * s.k,
    high = 5 * s.k;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.moveTo(x - half, y + 0.5);
      g.lineTo(x + half, y - high * 0.5);
      g.lineTo(x + half * 3.4, y + high * 1.1);
      g.lineTo(x + half * 2.6, y + high * 1.7);
      g.closePath();
      g.fill();
    },
    2,
  );
  boards(
    c,
    [
      [x - half, y - high],
      [x + half, y - high],
      [x + half * 1.06, y + 1],
      [x - half * 1.06, y + 1],
    ],
    { seed: s.seed, width: high * 1.3, line: 1.6 },
  );
}

/** A pot in its box: its middle, its waterline, its size, and how much of
 *  it (in its own size) the tide covers. */
const POT = { x: 72, tide: 152, size: 90, under: 0.3 } as const;
/** Its half width at the waterline, and that ring's half height. */
const RING = { half: 0.37 * POT.size, deep: 0.1 * POT.size };

/** The pot down to the waterline, dark where the water has wetted it. */
export function sunkPot(c: Ctx, seed: number) {
  const { x, tide, size, under } = POT;
  c.save();
  c.beginPath();
  c.moveTo(x - size, 0);
  c.lineTo(x - size, tide - RING.deep);
  c.lineTo(x - RING.half, tide - RING.deep);
  c.ellipse(x, tide - RING.deep, RING.half, RING.deep, 0, Math.PI, 0, true);
  c.lineTo(x + size, tide - RING.deep);
  c.lineTo(x + size, 0);
  c.closePath();
  c.clip();
  seedling(c, x, tide + size * under, size, seed, {
    under: 0,
    water: SHALLOWS.shoal,
  });
  c.globalCompositeOperation = "source-atop";
  const wet = c.createLinearGradient(0, tide - size * 0.3, 0, tide);
  const damp = tone(SHALLOWS.roofCoral, -0.55);
  wet.addColorStop(0, css(damp, 0));
  wet.addColorStop(0.3, css(damp, 0.45));
  wet.addColorStop(1, css(damp, 0.6));
  c.fillStyle = wet;
  c.fillRect(x - size / 2, tide - size * 0.3, size, size * 0.3);
  c.restore();
}

/** It stands in the tide: its color on the water, foam and ripples round it. */
export function potInTide(c: Ctx, s: Stand, pot: (c: Ctx, s: Stand) => void) {
  const box = ART_BOXES.seedling;
  const k = (SHALLOWS_SHAPES.seedling.w * s.k) / box.w;
  const y = s.y - (box.y + box.h - POT.tide + RING.deep) * k,
    half = RING.half * k,
    deep = RING.deep * k;
  // Its reflection, broken by the ripples and soon gone.
  c.fillStyle = css(mix(SHALLOWS.roofCoral, SHALLOWS.shoal, 0.45), 0.5);
  for (const [down, wide] of [
    [1.5, 0.92],
    [2.5, 0.72],
    [3.4, 0.44],
  ] as const) {
    c.beginPath();
    c.ellipse(
      s.x,
      y + deep * down,
      half * wide,
      deep * 0.36,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  ripples(c, s.x, y, half);
  pot(c, s);
  foamLine(c, s.x, y, half * 1.04, deep * 1.05, s.seed);
}
