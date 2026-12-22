/** Every den's room map, by the den's id (docs/den-keepers.md). */
import type { DenId } from "../../../../../../packages/shared/src/lobby-dens";
import { BEACH } from "./beach";
import { CABIN } from "./cabin";
import { CLUB } from "./club";
import { DOJO } from "./dojo";
import { LOCKER } from "./locker";
import { ROOF } from "./roof";
import { SPACE } from "./space";
import { TREE } from "./tree";
import type { RoomMap } from "./types";

export const ROOMS: Record<DenId, RoomMap> = {
  club: CLUB,
  locker: LOCKER,
  tree: TREE,
  dojo: DOJO,
  beach: BEACH,
  cabin: CABIN,
  roof: ROOF,
  space: SPACE,
};
