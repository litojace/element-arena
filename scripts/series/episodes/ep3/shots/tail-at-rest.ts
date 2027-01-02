/** Coilemur's tail while its owner sits by the box on its quilt, shots 42 to 46:
 *  behind it a loop with all it has caught, limp on the floor; and its end,
 *  which comes out at its other side, by the box. */
import { BODY_ART_IN_RIG, RIG_TALL } from "../../../engine/studio";
import { lands, type Lens, type Place } from "../../ep2/kitchen/lens";
import type { DrawsOn } from "../cast/roof-actors";
import { coilTail, stuckOn, type CoilTail } from "../props/coil-tail";
import type { RoofThings } from "../props/roof-things";
import { slidOut } from "../props/tail-slides";

/** Its rings, so far apart everywhere on it, in art units. */
const RINGS = 17;
/** Round behind its back, where the rest of it is. */
export const LOOP: CoilTail = {
  spine: [
    [0, 0, 8],
    [24, 4, 9.2],
    [48, 14, 9.8],
    [66, 22, 9.8],
    [84, 12, 9.6],
    [88, -8, 9.5],
    [70, -24, 9.4],
    [36, -26, 9.2],
    [4, -22, 9],
  ],
  every: RINGS,
};
/** So much of the loop there is while its tip is still at that side. */
export const TIP_AT_RIGHT = 0.625;
export const BUCKET_ON_IT = { along: 0.3125, off: [2, -48], turn: 10 } as const;
const limp = (metal: RoofThings["metal"]) =>
  stuckOn(LOOP, [
    { ...BUCKET_ON_IT, art: metal.bucket },
    { art: metal.umbrella, along: 0.3875, off: [-22, -46], turn: 10 },
    { art: metal.spoon, along: 0.525, off: [2, -10], turn: 38 },
    { art: metal.bell, along: 0.5875, off: [-11, 12], turn: 12 },
  ]);

/** From behind its back out over its quilt, and up: it looks who is there. */
export const LOOKS_UP: CoilTail = {
  spine: [
    [4, -40, 9],
    [2, -18, 9],
    [-14, 4, 9.2],
    [-40, 12, 9.4],
    [-60, 0, 9.4],
    [-63, -24, 9.2],
    [-53, -42, 9],
  ],
  every: RINGS,
};
/** Art units in a champion's height. */
const ART_TALL = RIG_TALL / BODY_ART_IN_RIG;
/** Its root over the floor, in heights. */
const ROOT_UP = 0.17;
const THICK = 9.6;
/** Spots on the roof's floor as spots of its tail, seen through that lens. */
function onTheRoof(
  lens: Lens,
  from: { x: number; y: number },
  spots: readonly Place[],
) {
  const root = lands(lens, { ...from, up: ROOT_UP }),
    art = (px: number) => (px / root.size) * ART_TALL;
  return spots.map((spot) => {
    const at = lands(lens, spot);
    return [
      art(at.x - root.x),
      art(at.y - root.y),
      (THICK * at.size) / root.size,
    ] as const;
  });
}
/** From behind its back over the quilt's edge, along before the box and who sits
 *  beside that, and on to the feet of who stands beyond. */
export const roundTheBox = (
  lens: Lens,
  from: { x: number; y: number },
  feet: { x: number; y: number },
): CoilTail => {
  const behind = LOOKS_UP.spine.slice(0, 3),
    floor = onTheRoof(lens, from, [
      { x: from.x - 0.24, y: 0.42, up: 0.02 },
      { x: from.x - 0.46, y: 0.78, up: 0 },
      { x: from.x - 0.76, y: 0.9, up: 0 },
      { x: from.x - 1.06, y: 0.86, up: 0 },
      { x: from.x - 1.36, y: 0.74, up: 0 },
      { x: feet.x + 0.28, y: feet.y + 0.5, up: 0.01 },
      { x: feet.x - 0.02, y: feet.y + 0.3, up: 0.06 },
    ]),
    spine = [...behind, ...floor];
  return { spine, every: RINGS, lies: spine.length };
};
/** All of it: its end as it is now, or still on its way round the loop. */
export const tailAtRest = (
  metal: RoofThings["metal"],
  { loop = 1, end }: { loop?: number; end?: CoilTail },
): DrawsOn[] => [
  limp(metal),
  coilTail(slidOut(LOOP, loop)),
  ...(end ? [coilTail(end)] : []),
];
/** From shot 33 on it has the box too: out from behind Coilemur, under the
 *  box's lower edge and up round its far corner, clear of the 8 and the tag. Neither moves, so they always touch. */
export const HOLDS_BOX: CoilTail = {
  // (Not on its joint: that turns with every breath, and the box would come off.)
  root: { x: 0, up: 7.2 },
  spine: [
    [0, 0, 8],
    [-34, 6, 9],
    [-64, -10, 9.6],
    [-90, -31, 10],
    [-124, -40, 10],
    [-158, -47, 10],
    [-184, -57, 10],
    [-193, -76, 9.6],
    [-182, -91, 9],
  ],
  turns: 16,
};
/** The bucket stands behind the tail, as in every shot from the front. */
export const BUCKET_BY_BOX = { along: 0.3, off: [-4, -27], turn: 10 } as const;
