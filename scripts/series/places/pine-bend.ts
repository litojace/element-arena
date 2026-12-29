/** The bend in the pines: where the trip begins and the night is spent. Painted
 *  with the story comic's own brushes, finer, for a tall frame. */
import { FRAME as VALE_FRAME } from "../../../apps/client/src/story/comic/scenery/vale-frame";
import {
  hillRow,
  hillsOf,
  plain,
  road,
  tufts,
  verge,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import {
  bush,
  pineShade,
  pineTree,
  rock,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { farRange } from "../../../apps/client/src/story/comic/scenery/paint/vale-land";
import { skyDome } from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import { newCanvas } from "../engine/paint";
import { withClaws } from "../props/road-prints";
import { LOWEST, painting, type Land } from "./land";
import { cloudsOverTheVale } from "./vale-clouds";
import { EYE_LINE, LAND } from "./woods-ground";

const DENSE = 2.7;
const WHOLE = { x: LAND.from, y: 0, w: LAND.wide, h: LOWEST } as const;
/** What stands on one stretch of the land, x from its left end. */
interface Stands {
  /** Pines [x, foot, height], furthest first. */
  pines: readonly (readonly [x: number, foot: number, tall: number])[];
  /** Bushes [x, foot, size]. */
  bushes: readonly (readonly [x: number, foot: number, size: number])[];
  /** The stone in the grass before the road, and the one behind it. */
  stones: { near: number; far: number };
}
const BEND: Stands = {
  pines: [
    [90, 560, 250],
    [330, 548, 200],
    [560, 566, 270],
    [720, 545, 190],
    [980, 560, 255],
    [1210, 570, 290],
    [1400, 550, 210],
    [30, 622, 430],
    [470, 610, 380],
    [860, 618, 420],
    [1348, 612, 390],
  ],
  bushes: [
    [260, 640, 24],
    [690, 636, 20],
    [1170, 644, 26],
  ],
  stones: { near: 610, far: 1080 },
};

/** The grass from `y` to the pictures' foot, over and over below it, every
 *  other time upside down so that no seam shows. */
function growGrass(c: CanvasRenderingContext2D, y: number) {
  const strip = VALE_FRAME.h - y;
  const { canvas, c: copy } = newCanvas(LAND.wide * DENSE, strip * DENSE);
  copy.drawImage(c.canvas, 0, -y * DENSE);
  for (let i = 0; VALE_FRAME.h + i * strip < LOWEST; i++) {
    c.save();
    const foot = VALE_FRAME.h + (i + (i % 2 ? 0 : 1)) * strip;
    c.translate(LAND.from, foot);
    c.scale(1, i % 2 ? 1 : -1);
    // A hair taller than its place, so no line of nothing shows between.
    c.drawImage(canvas, 0, -0.6, LAND.wide, strip + 1.2);
    c.restore();
  }
}
/** The comic's rock for a camera that comes this much closer than the comic's:
 *  its stone is painted that much finer, in the same shape and shades. */
const FINER = 3;
function fineRock(
  c: CanvasRenderingContext2D,
  ...[x, y, half, seed]: [x: number, y: number, half: number, seed: number]
) {
  c.save();
  c.scale(1 / FINER, 1 / FINER);
  rock(c, x * FINER, y * FINER, half * FINER, seed);
  c.restore();
}
/** Flowers over all of that grass. */
function sowFlowers(c: CanvasRenderingContext2D) {
  for (let i = 0; i < 3; i++) {
    c.save();
    c.translate(-i * 137, i * 84);
    verge(c);
    c.restore();
  }
}
function paintLand({ pines, bushes, stones }: Stands) {
  const { from } = LAND;
  return painting(WHOLE, DENSE, (c) => {
    plain(c, EYE_LINE);
    withClaws(c, road);
    growGrass(c, 822);
    pines.forEach(([x, foot, tall], i) => {
      pineShade(c, from + x, foot, tall);
      pineTree(c, from + x, foot, tall, 40 + i, foot < 590 ? 0.24 : 0);
    });
    for (const [x, y, s] of bushes) bush(c, from + x, y, s, x);
    fineRock(c, from + stones.near, 846, 26, 8);
    rock(c, from + stones.far, 650, 18, 5);
    tufts(c, EYE_LINE + 60, 660, 260, 3, 17);
    tufts(c, 812, LOWEST, 1000, 4, 24);
    sowFlowers(c);
  });
}
const paintFar = () =>
  painting(WHOLE, DENSE, (c) => {
    skyDome(c);
    cloudsOverTheVale(c);
    farRange(c);
    hillRow(c, EYE_LINE + 6, hillsOf(9, 5, 90), EYE_LINE + 150, 7, 0.42, 7);
    hillRow(c, EYE_LINE + 40, hillsOf(13, 8, 74), EYE_LINE + 190, 9, 0.24, 9);
  });

export const paintPineBend = (): Land => ({
  far: paintFar(),
  land: paintLand(BEND),
});
