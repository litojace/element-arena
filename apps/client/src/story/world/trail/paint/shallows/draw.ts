/**
 * How each of the Shallows' kinds (shapes.ts) is drawn: the comic's own
 * props (story/comic/scenery/paint/shallows-*.ts) brought down to the trail,
 * its small things at the trail's size, and the trail's own water and shore.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  crabPot,
  crate,
  lampPost,
} from "../../../../comic/scenery/paint/shallows-dockside";
import { DRIFTDOCK } from "../../../../comic/scenery/paint/shallows-driftdock";
import {
  moorings,
  DECK_TOP,
  scallop,
  seaStar,
  weedClump,
} from "../../../../comic/scenery/paint/shallows-flats";
import {
  shipAnchor,
  wreck,
} from "../../../../comic/scenery/paint/shallows-hull";
import { idol } from "../../../../comic/scenery/paint/shallows-idol";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import {
  iceBoulder,
  reeds,
} from "../../../../comic/scenery/paint/shallows-reeds";
import { reefRock } from "../../../../comic/scenery/paint/shallows-sea";
import { stiltHouse } from "../../../../comic/scenery/paint/shallows-village";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import {
  ART_BOXES,
  SHALLOWS_SHAPES,
  type ArtKind,
  type ShallowsKind,
} from "./shapes";
import { pearlClam, ruin } from "./shore";
import {
  beachedBoat,
  boatShade,
  lampFoot,
  potInTide,
  sandBank,
  sunkPot,
} from "./settled";
import { icePile } from "./ice";
import { frostPool, lilyPan, tidePool } from "./water";

/** Each borrowed prop, painted where its box (ART_BOXES) says it lies. */
const ART: Readonly<Record<ArtKind, (c: Ctx, seed: number) => void>> = {
  house: (c) => stiltHouse(c, DRIFTDOCK[0]),
  boatHouse: (c) => stiltHouse(c, DRIFTDOCK[1]),
  harborHouse: (c) => stiltHouse(c, DRIFTDOCK[2]),
  bakery: (c) => stiltHouse(c, DRIFTDOCK[3]),
  lampPost: (c) => lampPost(c, 40, 438, 416),
  crabPot: (c, seed) => crabPot(c, 100, 108, 160, seed),
  reeds: (c, seed) => reeds(c, 120, 258, 170, 226, seed),
  // A bank of them, shoulder to shoulder: the back ones first.
  reedBed: (c, seed) => {
    for (const [x, foot, w, h] of [
      [120, 258, 150, 240],
      [246, 258, 160, 226],
      [74, 278, 130, 196],
      [180, 280, 170, 250],
      [288, 279, 130, 204],
    ] as const)
      reeds(c, x, foot, w, h, seed + x);
  },
  seedling: (c, seed) => sunkPot(c, seed),
  mooring: (c) => {
    // The comic's moorings stand along its deck's far edge.
    c.translate(0, 90 - DECK_TOP);
    moorings(c, [32, 170, 308]);
  },
  rowboat: (c, seed) => beachedBoat(c, seed),
  wreck: (c) => wreck(c, 390, 438, 470),
  anchor: (c) => shipAnchor(c, 236, 150, 108),
  iceBoulder: (c) => iceBoulder(c, 170, 170, 256),
};

/** Room for a shade that falls well past its prop's box. */
const ART_PADS: Partial<Record<ArtKind, number>> = { lampPost: 48 };

/** A borrowed kind at its size on the trail, `paint` painting it in its box. */
export const borrowedAs =
  (kind: ArtKind, paint: (c: Ctx, seed: number) => void) =>
  (c: Ctx, s: Stand) =>
    drawComic(
      c,
      {
        box: ART_BOXES[kind],
        paint: (own) => paint(own, s.seed),
        pad: ART_PADS[kind],
      },
      s,
      SHALLOWS_SHAPES[kind].w * s.k,
      SHALLOWS.haze,
    );
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [
    kind,
    borrowedAs(kind, ART[kind]),
  ]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

export const SHALLOWS_DRAW: Readonly<
  Record<ShallowsKind, (c: Ctx, s: Stand) => void>
> = {
  ...BORROWED,
  rowboat: (c, s) => {
    boatShade(c, s);
    BORROWED.rowboat(c, s);
    sandBank(c, s);
  },
  lampPost: (c, s) => {
    BORROWED.lampPost(c, s);
    lampFoot(c, s);
  },
  seedling: (c, s) => potInTide(c, s, BORROWED.seedling),
  crate: (c, s) => crate(c, s.x, s.y, 32 * s.k, s.seed),
  ruinColumn: (c, s) => ruin(c, s, 4),
  ruinStump: (c, s) => ruin(c, s, 2),
  reef: (c, s) =>
    reefRock(c, s.x, s.y - 2 * s.k, 84 * s.k, 38 * s.k, s.seed, s.haze),
  pearlClam,
  seaStar: (c, s) => seaStar(c, s.x, s.y - 4 * s.k, 9 * s.k, s.seed),
  scallop: (c, s) => scallop(c, s.x, s.y - 3 * s.k, 9 * s.k, s.seed),
  weed: (c, s) => weedClump(c, s.x - 8 * s.k, s.y - 5 * s.k, 24 * s.k, s.seed),
  lilyPan,
  tidePool,
  frostPool,
  icePile: (c, s) => icePile(c, s, BORROWED.iceBoulder),
  idolSteps: (c, s) => idol(c, s.x, s.y, 100 * s.k, s.haze * 0.5),
};
