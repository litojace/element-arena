/**
 * Driftdock's boardwalk close up (chapter 2, panels 3 to 4a), painted by
 * scripts/story-paint over shallows.ts's sky and sea:
 *
 * - `shallows-ebb` and `shallows-flood`: the Flats, tide out and in;
 * - `shallows-dock`: the boardwalk, the Pearl Bakery on the right with
 *   Barnacle's boat square on its ridge, a lamp post on the left; the
 *   middle open to the sea behind the cast;
 * - `shallows-flood-soft`: the flood out of focus, behind a close-up;
 * - `shallows-spray`, `shallows-sill`: near, thrown water; buns cooling.
 */
import { FRAME } from "../vale-frame";
import type { Ctx } from "./brush";
import {
  SILL_SIZE,
  bunSill,
  crabPot,
  crate,
  lampPost,
  ropeCoil,
} from "./shallows-dockside";
import {
  DECK_TOP,
  boardwalk,
  flats,
  moorings,
  strandline,
} from "./shallows-flats";
import { SHALLOWS } from "./shallows-palette";
import { SPRAY_SIZE, flood, spray } from "./shallows-tide";
import { hangingWeed, stiltHouse, type House } from "./shallows-village";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;

/** The Pearl Bakery, and its neighbour's near corner past it. */
const BAKERY: House = {
  x0: W * 0.612,
  x1: W * 0.75,
  floor: DECK_TOP - 34,
  eave: DECK_TOP - 306,
  ridge: DECK_TOP - 468,
  sand: DECK_TOP + 6,
  deep: 0.16,
  paint: SHALLOWS.paintSea,
  trim: SHALLOWS.paintCoral,
  roof: SHALLOWS.roofCoral,
  seed: 210,
  windows: [0.2, 0.52],
  door: 0.85,
  awning: true,
  sign: true,
  boat: {
    at: 0.44,
    size: 330,
    band: SHALLOWS.paintBlue,
    tilt: 0.05,
    seed: 211,
    oar: true,
  },
};
const NEIGHBOUR: House = {
  x0: W * 0.785,
  x1: W * 0.92,
  floor: DECK_TOP - 38,
  eave: DECK_TOP - 286,
  ridge: DECK_TOP - 420,
  sand: DECK_TOP + 2,
  deep: 0.14,
  paint: SHALLOWS.paintCream,
  trim: SHALLOWS.paintSea,
  roof: SHALLOWS.roofTeal,
  seed: 220,
  windows: [0.27, 0.73],
  lamp: 0.5,
};

function ebb(c: Ctx) {
  flats(c);
  strandline(c, 201);
}

function dock(c: Ctx) {
  stiltHouse(c, NEIGHBOUR);
  stiltHouse(c, BAKERY);
  hangingWeed(c, W * 0.7, DECK_TOP - 448, 74, 212);
  boardwalk(c);
  moorings(
    c,
    [0.02, 0.1, 0.255, 0.345, 0.435, 0.52, 0.595].map((k) => k * W),
  );
  lampPost(c, W * 0.19, DECK_TOP + 14, 430);
  crate(c, W * 0.143, DECK_TOP + 18, 118, 310);
  crabPot(c, W * 0.145, DECK_TOP - 90, 104, 312);
  crabPot(c, W * 0.226, DECK_TOP + 34, 122, 314);
  ropeCoil(c, W * 0.262, DECK_TOP + 52, 92);
}

export const SHALLOWS_DOCK_SET = {
  id: "shallows-dock",
  pictures: {
    "shallows-ebb": { w: W, h: H, scale: DEN_SCALE, paint: ebb },
    "shallows-flood": { w: W, h: H, scale: DEN_SCALE, paint: flood },
    "shallows-dock": { w: W, h: H, scale: DEN_SCALE, paint: dock },
    "shallows-spray": { ...SPRAY_SIZE, scale: DEN_SCALE, paint: spray },
    "shallows-sill": { ...SILL_SIZE, scale: DEN_SCALE, paint: bunSill },
  },
  soft: {
    "shallows-flood-soft": { from: "shallows-flood", blur: 7 },
    "shallows-dock-soft": { from: "shallows-dock", blur: 9 },
  },
} satisfies ScenerySet;
