/**
 * How each of the Peaks' kinds (shapes.ts) is drawn: the comic's own props
 * (story/comic/scenery/paint/peaks-*.ts, hearthhollow-*.ts, sandstorm-*.ts)
 * brought down to the trail, and its small things at the trail's size.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  chimneySmoke,
  hearthFire,
  openHearth,
  woodpile,
} from "../../../../comic/scenery/paint/hearthhollow-parts";
import {
  COUNTED,
  counted,
} from "../../../../comic/scenery/paint/hearthhollow-woodpile";
import {
  housePlan,
  peaksHouse,
  type PeaksHouse,
} from "../../../../comic/scenery/paint/peaks-houses";
import { DUSK, PEAKS } from "../../../../comic/scenery/paint/peaks-light";
import {
  chestnutTree,
  festivalPole,
} from "../../../../comic/scenery/paint/peaks-props";
import { boulder, obsidian } from "../../../../comic/scenery/paint/peaks-rock";
import {
  brazier,
  brazierShade,
} from "../../../../comic/scenery/paint/peaks-terrace";
import { candleGroup } from "../../../../comic/scenery/paint/peaks-wax";
import { saguaro, tuft } from "../../../../comic/scenery/paint/sandstorm-props";
import { hoodoo, rock } from "../../../../comic/scenery/paint/sandstorm-rock";
import { chair, chairSide } from "../../../../comic/scenery/paint/wish-wall";
import { drawComic, type ComicArt } from "../comic-prop";
import type { Stand } from "../stand";
import { scorch } from "./embers";
import {
  ART_BOXES,
  BRAZIER,
  PEAKS_SHAPES,
  type ArtKind,
  type PeaksKind,
} from "./shapes";

/** The village's houses, each painted where its box (ART_BOXES) says. */
const house = (
  more: Pick<PeaksHouse, "roof" | "gable" | "seed"> & Partial<PeaksHouse>,
): PeaksHouse => ({ x: 300, y: 640, s: 440, wood: PEAKS.wood, ...more });
const RUST = house({ roof: "rust", gable: true, seed: 25 });
const SLATE = house({
  roof: "slate",
  gable: false,
  seed: 23,
  wood: [142, 70, 62],
});
const HONEY = house({ roof: "honey", gable: false, seed: 24 });
const HEARTH = house({
  roof: "brick",
  gable: true,
  seed: 21,
  wood: [92, 104, 92],
});

/** The village's first fire: its door open on the hearth, smoke going up. */
function hearthHouse(c: Ctx) {
  const { chimney } = housePlan(HEARTH);
  // Twice over: at the trail's size one pass of it is lost in the dusk.
  for (const seed of [HEARTH.seed, HEARTH.seed + 0.3])
    chimneySmoke(
      c,
      chimney.x,
      chimney.top - chimney.w * 0.6,
      HEARTH.s * 0.68,
      seed,
    );
  peaksHouse(c, HEARTH, DUSK);
  openHearth(c, HEARTH, DUSK);
  hearthFire(c, HEARTH);
}

const ART: Readonly<Record<ArtKind, (c: Ctx, seed: number) => void>> = {
  rustHouse: (c) => peaksHouse(c, RUST, DUSK),
  slateHouse: (c) => peaksHouse(c, SLATE, DUSK),
  honeyHouse: (c) => peaksHouse(c, HONEY, DUSK),
  hearthHouse,
  woodpile: (c) =>
    woodpile(c, { x: 190, y: 210, w: 320, rows: 5, r: 20, seed: 40 }, DUSK),
  festivalPole: (c) => festivalPole(c, 110, 450, 430, DUSK),
  candles: (c, seed) => candleGroup(c, 110, 250, 230, seed, DUSK),
  hoodoo: (c, seed) => hoodoo(c, 130, 390, 370, seed, DUSK),
  smallHoodoo: (c, seed) => hoodoo(c, 100, 270, 250, seed, DUSK),
  saguaro: (c) => saguaro(c, 100, 270, 250, DUSK),
  // Nobody in it: its near side goes straight on.
  rockingChair: (c) => {
    chair(c, DUSK, 1);
    chairSide(c, 0, 0, DUSK, 0.06);
  },
  chestnutTree: (c, seed) => chestnutTree(c, 210, 410, 400, seed, DUSK),
  brazier: (c, seed) => {
    const { x, y, h } = BRAZIER;
    brazierShade(c, x, y - 4, h);
    brazier(c, x, y, h, seed, DUSK);
  },
  obsidian: (c, seed) => obsidian(c, 100, 134, 120, seed, DUSK),
};
/** Room round a box for its long shade; the lit house's glow and smoke. */
const PAD = 170;
const LIT_PAD = 420;

export const artOf = (kind: ArtKind, seed: number): ComicArt => ({
  box: ART_BOXES[kind],
  paint: (c) => ART[kind](c, seed),
  pad: kind === "hearthHouse" ? LIT_PAD : PAD,
});

const borrowed =
  (kind: ArtKind, as: PeaksKind = kind) =>
  (c: Ctx, s: Stand) =>
    drawComic(c, artOf(kind, s.seed), s, PEAKS_SHAPES[as].w * s.k, DUSK.haze);
const BORROWED = Object.fromEntries(
  (Object.keys(ART) as ArtKind[]).map((kind) => [kind, borrowed(kind)]),
) as Record<ArtKind, (c: Ctx, s: Stand) => void>;

export const PEAKS_DRAW: Readonly<
  Record<PeaksKind, (c: Ctx, s: Stand) => void>
> = {
  ...BORROWED,
  terraceBrazier: borrowed("brazier", "terraceBrazier"),
  // The comic's counted rows, lying back along the ground.
  chestnutRows: (c, s) =>
    drawComic(
      c,
      { box: { x: 0, y: 0, ...COUNTED }, paint: (own) => counted(own, DUSK) },
      s,
      PEAKS_SHAPES.chestnutRows.w * s.k,
      DUSK.haze,
    ),
  scorch,
  tuft: (c, s) => tuft(c, s.x, s.y, 22 * s.k, s.seed, DUSK),
  redRock: (c, s) => rock(c, s.x, s.y, 17 * s.k, s.seed, DUSK),
  basaltRock: (c, s) => boulder(c, s.x, s.y, 17 * s.k, s.seed, DUSK),
};
