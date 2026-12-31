/**
 * Driftdock's houses, the farthest first, as the painters outside the comic
 * draw them (the trail at high tide): the village by day, boats on its roofs.
 */
import { FRAME } from "../vale-frame";
import { DECK_TOP } from "./shallows-flats";
import { SHALLOWS } from "./shallows-palette";
import type { House } from "./shallows-village";

const { w: W } = FRAME;

/**
 * Driftdock, the farthest house first. The Pearl Bakery stands nearest the
 * middle, with Barnacle's fleet on its ridge; the next house's boat still
 * shows inside a desktop panel's crop, so the tide plainly left several.
 */
export const DRIFTDOCK: readonly House[] = [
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
