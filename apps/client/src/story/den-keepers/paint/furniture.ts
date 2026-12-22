/**
 * Every piece of furniture's painter (spots/types.ts FurnitureId): each
 * den's own (furniture-<den>.ts) and the shadow where a thing stands.
 * Never loaded by the game (tests/unit/den-keepers.test.ts).
 */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import type { FurnitureId } from "../spots/types";
import * as cabin from "./furniture-cabin";
import * as club from "./furniture-club";
import { softShadow } from "./furniture-kit";
import * as space from "./furniture-space";
import { PERCHES, type PerchId } from "./perches";

export const FURNITURE: Record<
  Exclude<FurnitureId, PerchId>,
  (c: Ctx) => void
> = {
  contact: (c) => softShadow(c, 5, 1, 56, 8, 0.5),
  "club-lamp-cord": club.lampCord,
  "club-twins-cords": club.twinsCords,
  "club-sill": club.sill,
  "club-cushion": club.cushion,
  "club-crate": club.crate,
  "cabin-lamp-cord": cabin.lampCord,
  "cabin-pegs": cabin.pegs,
  "cabin-stockings": cabin.stockings,
  "cabin-log": cabin.halfLog,
  "cabin-basket": cabin.basket,
  "cabin-basket-front": cabin.basketFront,
  "cabin-blanket": cabin.blanket,
  "cabin-sill": cabin.sill,
  "space-lamp-tether": space.lampTether,
  "space-water": space.water,
  "space-water-front": space.waterFront,
  "space-dock": space.dock,
};
export { PERCHES };
