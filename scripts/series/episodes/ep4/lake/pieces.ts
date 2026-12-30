/** Where each painting of the lake stands, for any lens. */
import type { Picture } from "../../../engine/paint";
import type { Lens, Place } from "../../ep2/kitchen/lens";
import type { Spot } from "../../ep2/kitchen-map";
import { lying, type Surface } from "../../ep2/kitchen/surfaces";
import type { Piece } from "../../ep3/roof/pieces";
import { shadowUnder, upright } from "../../ep3/roof/placed-art";
import type { LakeArt } from "./art";
import type { Hour } from "./hours";
import { HOLE_ART } from "./ice-things";
import { DOOR_LEAF, MAT } from "./lone-door";
import { BOAT, DOOR, FLAG, HOLE, LAMPS, PINES, REEDS, SNOWMAN } from "./map";

/** Along the bank's back, with their size. */
export const DRIFTS: readonly (Spot & { size: number })[] = [
  { x: -3.1, y: -3.6, size: 1.05 },
  { x: -4.6, y: -2.4, size: 1.2 },
  { x: -3.9, y: -6.2, size: 1.3 },
  { x: -1.75, y: -2.75, size: 0.62 },
];
const scaled = ({ canvas, x, y, w, h }: Picture, k: number): Picture => ({
  ...{ canvas, x: x * k, y: y * k, w: w * k, h: h * k },
});
/** An upright thing, and the soft shade under it, `wide` by `deep` cm. */
const stood = (
  lens: Lens,
  art: Picture,
  { x, y }: Spot,
  [wide, deep]: readonly [number, number],
): Piece[] => [
  shadowUnder(lens, { x, y, up: 0 }, [wide, deep]),
  upright(lens, art, { at: { x, y, up: 0 } }),
];

/** What the door does, and its bell. */
interface Standing extends DoorNow {
  doorAt?: Spot;
  /** The snowman's carrot is on somebody else. */
  noNose?: boolean;
  /** The small red flag, turned about its foot, in degrees, clockwise. */
  flagTurn?: number;
}
interface DoorNow {
  doorOpen?: number;
  bellSwings?: number;
  bellPulled?: boolean;
}
/** The leaf on its hinges at the right, clear of the bell, `open` of the way,
 *  away from us. */
function doorLeaf(art: HTMLCanvasElement, spot: Spot, open: number): Piece {
  const turn = open * Math.PI * 0.58,
    x0 = spot.x - DOOR_LEAF.x / 100,
    wide = DOOR_LEAF.w / 100,
    foot = DOOR_LEAF.up / 100,
    top = foot + DOOR_LEAF.h / 100,
    y = spot.y - 0.02,
    end = { x: x0 - Math.cos(turn) * wide, y: y - Math.sin(turn) * wide };
  const at = (p: Spot, up: number): Place => ({ ...p, up }),
    hinge = { x: x0, y };
  return {
    ...{ art, near: spot.y - 0.01 },
    corners: [at(hinge, top), at(end, top), at(end, foot), at(hinge, foot)],
  };
}
export const bellBy = ({ x, y }: Spot): Place => ({
  ...{ x: x - DOOR.wide / 2 - 0.2, y: y + 0.02, up: 1.38 },
});
export const doorPieces = (
  lens: Lens,
  { door }: LakeArt,
  { x, y }: Spot,
  { doorOpen = 0, bellSwings = 0, bellPulled = false }: DoorNow = {},
): Piece[] => [
  shadowUnder(lens, { x, y, up: 0 }, [150, 34]),
  doorLeaf(door.leaf, { x, y }, doorOpen),
  upright(lens, door.frame, { at: { x, y, up: 0 } }),
  upright(lens, bellPulled ? door.bellPulled : door.bell, {
    ...{ at: bellBy({ x, y }), turn: bellSwings },
  }),
];
/** What lies flat on the ice: everybody walks over it. */
export function flatThings({ door, hole }: LakeArt): Surface[] {
  const half = MAT.wide / 200,
    front = DOOR.y + 0.62,
    round = (HOLE_ART / 200) * (HOLE.radius / 0.11);
  return [
    {
      art: hole,
      corners: lying(
        [HOLE.x - round, HOLE.x + round],
        [HOLE.y - round, HOLE.y + round],
        0.002,
      ),
    },
    {
      art: door.mat,
      corners: lying(
        [DOOR.x - half, DOOR.x + half],
        [front - MAT.deep / 100, front],
        0.01,
      ),
    },
  ];
}
/** All that stands, in no order. */
export const standingThings = (
  lens: Lens,
  art: LakeArt,
  { lamps }: Hour,
  { doorAt = DOOR, noNose = false, flagTurn = 0, ...now }: Standing = {},
): Piece[] => [
  ...PINES.flatMap((it, i) => stood(lens, art.pines[i], it, [260, 90])),
  ...DRIFTS.map(({ x, y, size }, i) =>
    upright(lens, scaled(art.drifts[i], size), { at: { x, y, up: -0.01 } }),
  ),
  ...LAMPS.flatMap((it, i) => [
    ...stood(lens, art.lamp.body, it, [90, 34]),
    ...(lamps[i] > 0.01
      ? [
          upright(lens, art.lamp.light, {
            ...{ at: { ...it, up: 0 }, layer: 1, own: lamps[i] * 1.1 },
          }),
        ]
      : []),
  ]),
  ...stood(lens, noNose ? art.noNose : art.snowman, SNOWMAN, [130, 46]),
  ...REEDS.flatMap((it, i) =>
    stood(lens, scaled(art.reeds[i], it.size), it, [90, 34]),
  ),
  shadowUnder(lens, { ...FLAG, up: 0 }, [26, 12]),
  upright(lens, art.flag, { at: { ...FLAG, up: 0 }, turn: flagTurn }),
  ...stood(lens, art.boat, BOAT, [290, 70]),
  ...doorPieces(lens, art, doorAt, now),
];
