/**
 * Where you pick a thing you own: under a slot of the Wardrobe's Outfit tab
 * (a skin under its fighter too), in My Pets under its pet, among your
 * titles, your dens or your stickers. From the shared catalogues only, so
 * the Lobby can ask before a picker's code loads.
 */
import type { CharacterId } from "../../../../packages/shared/src/index";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import {
  DEN_IDS,
  type DenId,
} from "../../../../packages/shared/src/lobby-dens";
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
import { STICKER_PACKS } from "../../../../packages/shared/src/stickers";

export type ItemPlace =
  | { picker: "pets"; species: PetSpecies }
  | { picker: "wardrobe"; slot: "champion"; champion: CharacterId }
  | { picker: "wardrobe"; slot: WornSlot }
  | { picker: "titles" }
  | { picker: "dens" }
  | { picker: "stickers" };

/** A title's and a den's id among the marks (arena_new_marks_received). */
const TITLE = "title-";
const DEN = "den-";
export const titleItem = (id: string) => `${TITLE}${id}`;
export const denItem = (id: DenId) => `${DEN}${id}`;

const DEN_ITEMS = new Set(DEN_IDS.map(denItem));
const PACK_ITEMS = new Set(STICKER_PACKS.map((p) => p.item));

/** None for what no picker shows (a retired Color, an id newer than this
 * build). */
export function itemPlace(id: string): ItemPlace | undefined {
  if (id.startsWith(TITLE)) return { picker: "titles" };
  if (DEN_ITEMS.has(id)) return { picker: "dens" };
  if (PACK_ITEMS.has(id)) return { picker: "stickers" };
  const pet = PET_SKIN_BY_ID[id];
  if (pet) return { picker: "pets", species: pet.species };
  const skin = CHAMPION_SKIN_BY_ID[id];
  if (skin)
    return { picker: "wardrobe", slot: "champion", champion: skin.champion };
  const slot = (
    LOOK_ITEM_BY_ID[id] ??
    RAID_COSMETICS[id as keyof typeof RAID_COSMETICS] ??
    JOURNEY_ITEM_BY_ID[id]
  )?.slot;
  return slot && isWornSlot(slot) ? { picker: "wardrobe", slot } : undefined;
}

/** On the Wardrobe's screen: its Outfit tab or My Pets. */
export const inWardrobe = (p: ItemPlace) =>
  p.picker === "wardrobe" || p.picker === "pets";
