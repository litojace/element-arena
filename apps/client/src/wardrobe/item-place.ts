/**
 * Where an item sits in the Wardrobe: under a slot of its Outfit tab (a
 * skin under its fighter too), or in My Pets under its pet. From the shared
 * catalogues only, so the Lobby can ask before the Wardrobe's code loads.
 */
import type { CharacterId } from "../../../../packages/shared/src/index";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import {
  PET_SKIN_BY_ID,
  type PetSpecies,
} from "../../../../packages/shared/src/pets";
import {
  RAID_COSMETICS,
  isWornSlot,
  type WornSlot,
} from "../../../../packages/shared/src/raid";
import {
  CHAMPION_SKIN_BY_ID,
  LOOK_ITEM_BY_ID,
} from "../../../../packages/shared/src/shop";

export type ItemPlace =
  | { tab: "pets"; species: PetSpecies }
  | { tab: "wardrobe"; slot: "champion"; champion: CharacterId }
  | { tab: "wardrobe"; slot: WornSlot };

/** None for what the Wardrobe doesn't show (a retired Color, an id newer
 * than this build). */
export function itemPlace(id: string): ItemPlace | undefined {
  const pet = PET_SKIN_BY_ID[id];
  if (pet) return { tab: "pets", species: pet.species };
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin)
    return { tab: "wardrobe", slot: "champion", champion: skin.champion };
  const slot = (
    LOOK_ITEM_BY_ID[id] ??
    RAID_COSMETICS[id as keyof typeof RAID_COSMETICS] ??
    JOURNEY_ITEM_BY_ID[id]
  )?.slot;
  return slot && isWornSlot(slot) ? { tab: "wardrobe", slot } : undefined;
}
