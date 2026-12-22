/**
 * Pearlwater Shallows' pictures (docs/story-scenery.md; chapter 2's
 * backdrops, docs/story/chapter-2.md on claude/story-design), painted by
 * scripts/story-paint as the Vale's are, at the same frame:
 *
 * - `shallows-far`: the sky, the sea, the reef and Tidelotl's idol, opaque;
 * - `shallows-clouds`: the near cotton clouds, drifting over it;
 * - `shallows-wide`: the Flats at low tide, the Wreck, Driftdock with its
 *   boats on the roofs, the boardwalk the cast stands on;
 * - `shallows-ladder`: near, the ladder's head and its coil of rope.
 *
 * Composition (parts of the width): what panel 1 shows of the Wreck and
 * the first house lies inside a desktop panel's crop too; behind the cast
 * only what is low and far.
 */
import { FRAME, HORIZON } from "../vale-frame";
import type { Ctx } from "./brush";
import {
  DECK_TOP,
  boardwalk,
  flats,
  moorings,
  strandline,
} from "./shallows-flats";
import { SHALLOWS } from "./shallows-palette";
import {
  idol,
  reefRock,
  shallowsClouds,
  shallowsSea,
  shallowsSky,
} from "./shallows-sea";
import {
  LADDER_SIZE,
  hangingWeed,
  ladderHead,
  stiltHouse,
  type House,
} from "./shallows-village";
import { shipAnchor, wreck } from "./shallows-wreck";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** Where the idol stands on the reef, as a part of the width. */
const IDOL_X = 0.535;

/**
 * Driftdock, the farthest house first. The Pearl Bakery stands nearest the
 * middle, with Barnacle's fleet on its ridge; the next house's boat still
 * shows inside a desktop panel's crop, so the tide plainly left several.
 */
const DRIFTDOCK: readonly House[] = [
  {
    x0: W * 0.935,
    x1: W * 1.03,
    floor: DECK_TOP - 50,
    eave: DECK_TOP - 204,
    ridge: DECK_TOP - 306,
    sand: DECK_TOP - 8,
    deep: 0.12,
    paint: SHALLOWS.paintCream,
    trim: SHALLOWS.paintBlue,
    roof: SHALLOWS.roofCoral,
    seed: 240,
    windows: [0.62],
    door: 0.26,
  },
  {
    x0: W * 0.838,
    x1: W * 0.918,
    floor: DECK_TOP - 52,
    eave: DECK_TOP - 210,
    ridge: DECK_TOP - 322,
    sand: DECK_TOP - 8,
    deep: 0.12,
    paint: SHALLOWS.paintBlue,
    trim: SHALLOWS.paintSun,
    roof: SHALLOWS.roofSlate,
    seed: 230,
    windows: [0.28],
    door: 0.72,
    boat: {
      at: 0.5,
      size: 186,
      band: SHALLOWS.paintSun,
      tilt: 0.05,
      seed: 231,
    },
  },
  {
    x0: W * 0.749,
    x1: W * 0.819,
    floor: DECK_TOP - 56,
    eave: DECK_TOP - 214,
    ridge: DECK_TOP - 296,
    sand: DECK_TOP - 10,
    deep: 0.14,
    paint: SHALLOWS.paintCream,
    trim: SHALLOWS.paintSea,
    roof: SHALLOWS.roofTeal,
    seed: 220,
    windows: [0.27, 0.73],
    lamp: 0.5,
    boat: {
      at: 0.38,
      size: 158,
      band: SHALLOWS.paintCoral,
      tilt: -0.09,
      seed: 221,
    },
  },
  {
    x0: W * 0.655,
    x1: W * 0.737,
    floor: DECK_TOP - 52,
    eave: DECK_TOP - 222,
    ridge: DECK_TOP - 330,
    sand: DECK_TOP - 6,
    deep: 0.17,
    paint: SHALLOWS.paintSea,
    trim: SHALLOWS.paintCoral,
    roof: SHALLOWS.roofCoral,
    seed: 210,
    windows: [0.2, 0.52],
    door: 0.85,
    awning: true,
    sign: true,
    boat: {
      at: 0.46,
      size: 200,
      band: SHALLOWS.paintBlue,
      tilt: 0.06,
      seed: 211,
      oar: true,
    },
  },
];

function far(c: Ctx) {
  shallowsSky(c);
  shallowsSea(c, HY + 130);
  // The rest lies under the middle layer.
  c.fillStyle = `rgb(${SHALLOWS.sand.join(",")})`;
  c.fillRect(0, HY + 128, W, H - HY - 128);
  // The reef's rocks, thinning with distance, then the idol on its own.
  for (const [k, dy, w, h, seed, haze] of [
    [0.06, 20, 150, 34, 11, 0.4],
    [0.2, 24, 110, 22, 12, 0.4],
    [0.4, 18, 120, 20, 13, 0.45],
    [0.45, 28, 80, 26, 14, 0.36],
    [0.62, 30, 130, 30, 15, 0.34],
    [0.68, 18, 90, 18, 16, 0.45],
    [0.9, 26, 170, 38, 17, 0.36],
  ] as const)
    reefRock(c, W * k, HY + dy, w, h, seed, haze);
  reefRock(c, W * IDOL_X, HY + 34, 330, 30, 18, 0.24);
  idol(c, W * IDOL_X, HY + 22, 62, 0.16);
}

function wide(c: Ctx) {
  flats(c);
  strandline(c, 201);
  wreck(c, W * 0.262, HY + 104, 470);
  shipAnchor(c, W * 0.352, HY + 128, 92);
  for (const house of DRIFTDOCK) stiltHouse(c, house);
  hangingWeed(c, W * 0.662, DECK_TOP - 315, 62, 212);
  boardwalk(c);
  moorings(
    c,
    [0.03, 0.105, 0.18, 0.31, 0.4, 0.49, 0.58, 0.67].map((k) => k * W),
  );
}

export const SHALLOWS_SET = {
  id: "shallows",
  pictures: {
    "shallows-far": { w: W, h: H, opaque: true, scale: DEN_SCALE, paint: far },
    "shallows-clouds": {
      w: W,
      h: Math.round(H * 0.5),
      scale: DEN_SCALE,
      paint: shallowsClouds,
    },
    "shallows-wide": { w: W, h: H, scale: DEN_SCALE, paint: wide },
    "shallows-ladder": { ...LADDER_SIZE, scale: DEN_SCALE, paint: ladderHead },
  },
} satisfies ScenerySet;
