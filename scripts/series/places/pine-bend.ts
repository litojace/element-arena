/** The bend in the pines, and the stretch past it, where the trip is. Painted
 *  with the story comic's own brushes, finer, for a tall frame. */
import {
  hillRow,
  hillsOf,
  plain,
  road,
  tufts,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-ground";
import {
  bush,
  pineShade,
  pineTree,
  rock,
} from "../../../apps/client/src/story/comic/scenery/paint/vale-props";
import { farRange } from "../../../apps/client/src/story/comic/scenery/paint/vale-land";
import { skyDome } from "../../../apps/client/src/story/comic/scenery/paint/vale-sky";
import { withClaws } from "../props/road-prints";
import { LOWEST, painting, type Land } from "./land";
import { fineRock, growGrass, sowFlowers } from "./meadow";
import { cloudsOverTheVale } from "./vale-clouds";
import { EYE_LINE, LAND } from "./woods-ground";

const DENSE = 2.7;
/** A pine's trunk, in its heights: half as wide as it is, and how far up it is
 *  bare. */
const TRUNK = { half: 0.047, bare: 0.24 } as const;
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
    [112, 640, 24],
    [690, 636, 20],
    [1170, 644, 26],
  ],
  stones: { near: 610, far: 1080 },
};

/** Further on: no tree of the bend's is here. */
const PAST_IT: Stands = {
  pines: [
    [40, 556, 230],
    [230, 566, 280],
    [500, 546, 195],
    [650, 562, 250],
    [930, 548, 205],
    [1110, 566, 270],
    [1330, 552, 220],
    [1460, 564, 260],
    [345, 616, 400],
    [800, 610, 375],
    [1040, 620, 430],
    [1425, 614, 395],
  ],
  bushes: [
    [160, 642, 22],
    [570, 638, 25],
  ],
  stones: { near: 380, far: 700 },
};

/** Grass that `grow` paints about the pines, and none of it on a trunk: what
 *  would be there is behind that. (As wide as `pineTree` has one.) */
function offTrunks(
  c: CanvasRenderingContext2D,
  pines: Stands["pines"],
  grow: () => void,
) {
  const open = new Path2D();
  open.rect(WHOLE.x, WHOLE.y, WHOLE.w, WHOLE.h);
  for (const [x, foot, tall] of pines) {
    const half = TRUNK.half * tall,
      high = TRUNK.bare * tall;
    open.rect(LAND.from + x - half, foot - high, 2 * half, high);
  }
  c.save();
  c.clip(open, "evenodd");
  grow();
  c.restore();
}
function paintLand({ pines, bushes, stones }: Stands) {
  const { from } = LAND;
  return painting(WHOLE, DENSE, (c) => {
    plain(c, EYE_LINE);
    withClaws(c, road);
    growGrass(c, 822, { x: from, w: LAND.wide }, DENSE);
    pines.forEach(([x, foot, tall], i) => {
      pineShade(c, from + x, foot, tall);
      pineTree(c, from + x, foot, tall, 40 + i, foot < 590 ? 0.24 : 0);
    });
    for (const [x, y, s] of bushes) bush(c, from + x, y, s, x);
    fineRock(c, from + stones.near, 846, 26, 8);
    rock(c, from + stones.far, 650, 18, 5);
    offTrunks(c, pines, () => tufts(c, EYE_LINE + 60, 660, 260, 3, 17));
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
export const paintPastTheBend = (): Land => ({
  far: paintFar(),
  land: paintLand(PAST_IT),
});
