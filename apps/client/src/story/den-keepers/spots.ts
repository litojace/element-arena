/**
 * Where each Keeper lives in each den (docs/den-keepers.md, "Where they
 * live"), in drawing units. It sits on, in or hangs from something the room
 * has, or one small piece that belongs there, each at its own height. The
 * places belong to the room: the camera moves them with the den.
 */
import type { DenId } from "../../../../../packages/shared/src/lobby-dens";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { CABIN } from "./spots/cabin";
import { CLUB } from "./spots/club";
import { shelfRow, swingRow } from "./spots/row";
import { SPACE } from "./spots/space";
import type {
  DenPlaces,
  KeeperPlace,
  PlacesFrom,
  StageShape,
} from "./spots/types";

/**
 * What a finger takes round each Keeper (drawing units): 44 px on the
 * smallest phone with a party of four (0.417 px a unit).
 */
export const HIT = { w: 107, h: 106 } as const;
/** Every Keeper's size: about a third of a fighter's height, alone. */
export const KEEPER_SIZE = 0.92;
/** The wall a line may cover, clear of the rail and the Journey card. */
export const ROW_ENDS = { left: 420, right: 1237 };

export const DEN_PLACES: Record<DenId, DenPlaces> = {
  club: CLUB,
  locker: shelfRow("steel"),
  tree: shelfRow("oak"),
  dojo: shelfRow("walnut"),
  beach: shelfRow("bamboo"),
  cabin: CABIN,
  roof: swingRow(),
  space: SPACE,
};

/** The stage's shape from its size (px): 16:9 and 16:10 are "phone". */
export const stageShape = (w: number, h: number): StageShape =>
  w / h > 1.95 ? "long" : w / h < 1.55 ? "tablet" : "phone";

/** The place for the most fighters up to `fighters`, if there is one. */
const placeFrom = (
  places: PlacesFrom | undefined,
  id: RaidBossId,
  fighters: number,
) =>
  ([4, 3, 2, 1] as const)
    .filter((n) => n <= Math.max(1, fighters))
    .map((n) => places?.[n]?.[id])
    .find(Boolean);

/** Where `id` lives: the stage's own shape first, then what suits every one. */
export const placeOf = (
  den: DenId,
  id: RaidBossId,
  fighters: number,
  shape: StageShape,
): KeeperPlace => {
  const { every, ...own } = DEN_PLACES[den];
  return (
    (shape !== "phone" && placeFrom(own[shape], id, fighters)) ||
    placeFrom(every, id, fighters) ||
    every[1][id]
  );
};

/** The middle of a Keeper standing at `place`: what a finger aims at. */
export function middleOf({ x, y, turn = 0 }: KeeperPlace) {
  const a = (turn * Math.PI) / 180,
    up = 47;
  return { x: x + Math.sin(a) * up, y: y - Math.cos(a) * up };
}
