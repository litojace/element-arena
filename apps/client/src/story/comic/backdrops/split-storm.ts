/**
 * The storm over Coilworks that is two storms (chapter 7; modeled in
 * scripts/comic-blender/coil_sky): a sky and the two great forks of lightning
 * in it, blue in the west, gold in the east. Each fork is a see-through picture
 * of its own (CUT in coil_sky/pictures.py has its box), behind the houses.
 */
import type { ScenePiece } from "./backdrop";

const FORK = { w: 420, h: 420 } as const;

/** Over the town, as it is seen from its streets and yards. */
const TOWN_FORKS: readonly ScenePiece[] = [
  { picture: "coilworks-sky-fork-west", box: { x: 350, y: 20, ...FORK } },
  { picture: "coilworks-sky-fork-east", box: { x: 2640, y: 20, ...FORK } },
];

/** Far off, as it is seen from above the town and from the Ring. */
const FAR_FORKS: readonly ScenePiece[] = [
  { picture: "coilworks-fork-west", box: { x: 260, y: 0, ...FORK } },
  { picture: "coilworks-fork-east", box: { x: 2800, y: 0, ...FORK } },
];

export const TOWN_STORM: ScenePiece[] = [
  { picture: "coilworks-sky" },
  ...TOWN_FORKS,
];

/** The same with the whole town dark under it. */
export const TOWN_STORM_OUT: ScenePiece[] = [
  { picture: "coilworks-sky-out" },
  ...TOWN_FORKS,
];

export const FAR_STORM: ScenePiece[] = [
  { picture: "coilworks-far" },
  ...FAR_FORKS,
];

/** Each out of focus, behind somebody close by: its soft copies. */
const soft = (storm: readonly ScenePiece[]): ScenePiece[] =>
  storm.map((piece) => ({ ...piece, picture: `${piece.picture}-soft` }));

export const TOWN_STORM_SOFT = soft(TOWN_STORM);
export const TOWN_STORM_OUT_SOFT = soft(TOWN_STORM_OUT);
export const FAR_STORM_SOFT = soft(FAR_STORM);

/** The far sky once it is over. */
export const FAR_CLEAR: ScenePiece[] = [{ picture: "coilworks-far-clear" }];
