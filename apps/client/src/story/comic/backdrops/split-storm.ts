/**
 * The storm over Coilworks that is two storms (chapter 7; modeled in
 * scripts/comic-blender/coil_sky): a sky and the two great forks of lightning
 * in it, blue in the west, gold in the east. Each fork is a see-through picture
 * of its own (coil_sky/pictures.py), behind the houses; they strike by turns
 * (lightning.ts). Where the forks strike
 * is each place's own, so that no sign, magnet or coil stands before them.
 */
import type { ScenePiece } from "./backdrop";
import { byTurns } from "./lightning";

/** A fork's picture: as wide and as high as this in the frame. */
const FORK = { w: 420, h: 420 } as const;
/** Each fork's left, in the frame's units across. */
type ForkPlaces = Readonly<{ west: number; east: number }>;

/** Over the town, as it is seen from its streets and yards. */
const overTown = (sky: string, { west, east }: ForkPlaces): ScenePiece[] => [
  { picture: sky },
  ...byTurns([
    { picture: "coilworks-sky-fork-west", box: { x: west, y: 0, ...FORK } },
    { picture: "coilworks-sky-fork-east", box: { x: east, y: 20, ...FORK } },
  ]),
];

/** Far off, as it is seen from above the town and from the Ring. */
const farOff = ({ west, east }: ForkPlaces): ScenePiece[] => [
  { picture: "coilworks-far" },
  ...byTurns([
    { picture: "coilworks-fork-west", box: { x: west, y: 0, ...FORK } },
    { picture: "coilworks-fork-east", box: { x: east, y: 0, ...FORK } },
  ]),
];

/** A storm out of focus, behind somebody close by: its soft copies. */
export const softly = (storm: readonly ScenePiece[]): ScenePiece[] =>
  storm.map((piece) => ({ ...piece, picture: `${piece.picture}-soft` }));

const STREET: ForkPlaces = { west: 1290, east: 2640 };
const ROOF: ForkPlaces = { west: 800, east: 2640 };
const YARD: ForkPlaces = { west: 960, east: 2640 };

export const STREET_STORM = overTown("coilworks-sky", STREET);
export const ROOF_STORM = overTown("coilworks-sky", ROOF);
export const YARD_STORM = overTown("coilworks-sky", YARD);

/** The same with the whole town dark under it. */
export const STREET_STORM_OUT = overTown("coilworks-sky-out", STREET);
export const SWITCHYARD_STORM = overTown("coilworks-sky-out", ROOF);

/** Over the whole town, beside the Ring's towers. */
export const WIDE_STORM = farOff({ west: 1100, east: 2480 });
/** At the Ring, between its near towers. */
export const RING_STORM = farOff({ west: 1110, east: 2180 });
/** Over the stair up to it, whose towers stand further in. */
export const STAIR_STORM = farOff({ west: 1230, east: 1930 });
export const GATE_STORM = farOff({ west: 900, east: 1800 });

/** The far sky once it is over. */
export const FAR_CLEAR: ScenePiece[] = [{ picture: "coilworks-far-clear" }];
