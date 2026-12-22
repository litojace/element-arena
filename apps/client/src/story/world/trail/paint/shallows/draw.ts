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
  seedling,
} from "../../../../comic/scenery/paint/shallows-reeds";
import { reefRock } from "../../../../comic/scenery/paint/shallows-sea";
import {
  rowboat,
  stiltHouse,
} from "../../../../comic/scenery/paint/shallows-village";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import {
  ART_BOXES,
  SHALLOWS_SHAPES,
  type ArtKind,
  type ShallowsKind,
} from "./shapes";
import { foamLine, pearlClam, ruin } from "./shore";
import { icePile } from "./ice";
import { frostPool, lilyPan, tidePool } from "./water";

/**
 * The comic's potted seedling with the tide a quarter of the way up it: cut
 * at the waterline (x, y), a ring of foam round it, so what shows below is
 * the trail's own water.
 */
function wadingPot(c: Ctx, x: number, y: number, s: number, seed: number) {
  const half = s * 0.4;
  const round = (dy: number) =>
    c.ellipse(x, y + dy, half, s * 0.09, 0, 0, Math.PI);
  c.save();
  c.beginPath();
  c.rect(x - s, 0, s * 2, y);
  round(0);
  c.clip();
  seedling(c, x, y + s * 0.22, s, seed, { under: 0, water: SHALLOWS.shoal });
  c.restore();
  foamLine(c, x, y + 1, half, s * 0.09, seed);
}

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
  seedling: (c, seed) => wadingPot(c, 72, 150, 90, seed),
  mooring: (c) => {
    // The comic's moorings stand along its deck's far edge.
    c.translate(0, 90 - DECK_TOP);
    moorings(c, [32, 170, 308]);
  },
  rowboat: (c, seed) =>
    rowboat(c, 130, 88, 220, { band: SHALLOWS.paintCoral, tilt: 0.05, seed }),
  wreck: (c) => wreck(c, 390, 438, 470),
  anchor: (c) => shipAnchor(c, 236, 150, 108),
  iceBoulder: (c) => iceBoulder(c, 170, 170, 256),
};

const borrowed = (kind: ArtKind) => (c: Ctx, s: Stand) =>
  drawComic(
    c,
    { box: ART_BOXES[kind], paint: (own) => ART[kind](own, s.seed) },
    s,
    SHALLOWS_SHAPES[kind].w * s.k,
    SHALLOWS.haze,
  );
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [kind, borrowed(kind)]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

export const SHALLOWS_DRAW: Readonly<
  Record<ShallowsKind, (c: Ctx, s: Stand) => void>
> = {
  ...BORROWED,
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
