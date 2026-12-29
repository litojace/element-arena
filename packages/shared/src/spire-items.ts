/**
 * The seven prizes only the Spire gives, one for each zone's top floor
 * (owner's plan for 2.0, 29 Dec 2026). Never sold; also given to whoever had
 * passed the floor before the prize existed.
 *
 * This is the one place an item's art is switched on. A prize stays unseen
 * and ungiven until it is drawn. To bring one out, in one pull request:
 *   1. draw it where its slot's pieces live: a frame in scripts/spire-frames, an aura
 *      in skins/auras, an entrance or a victory in its effects table, a pet's
 *      look as a PetSkin in SPIRE_PET_SKINS (pets.ts), all under this id;
 *   2. add its floor to DRAWN_FLOORS here, which sets `drawn`: it joins
 *      REWARD_ITEMS, whose tests then ask for its art and its words;
 *   3. add a migration with `select public.arena_spire_open_item('<id>');`:
 *      it is given from then on, and to everyone already past its floor.
 */
import type { JourneyItem } from "./journey.js";
import type { PetSpecies } from "./pets.js";
import type { Rarity } from "./shop.js";

interface SpirePrize {
  /** The floor whose first clear gives it. */
  floor: number;
  rarity: Rarity;
  /** Its art is in the game, and players may see and get it. */
  drawn: boolean;
}
/** A piece you wear on every fighter: a frame, an aura, an entrance, a victory. */
export interface SpireLookItem extends SpirePrize, JourneyItem {}
/** A pet's look: one for each species, all given together. */
export interface SpirePetItem extends SpirePrize {
  id: string;
  slot: "pet-look";
  species: PetSpecies;
  name: string;
  description: string;
}
export type SpireItem = SpireLookItem | SpirePetItem;

/** The floors whose prizes have their art in the game. */
const DRAWN_FLOORS: ReadonlySet<number> = new Set([10, 20, 30, 40, 50, 60, 70]);

/** The Spire's violet and the gold of its windows. */
const VIOLET = "#a98bf0",
  LAMP = "#ffd65b";
const look = (
  floor: number,
  id: string,
  name: string,
  slot: JourneyItem["slot"],
  rarity: Rarity,
  description: string,
): SpireLookItem => ({
  floor,
  id,
  name,
  slot,
  rarity,
  description,
  color: VIOLET,
  accent: LAMP,
  drawn: DRAWN_FLOORS.has(floor),
});
const tinyClimber = (species: PetSpecies): SpirePetItem => ({
  floor: 20,
  id: `pet-${species}-tiny-climber`,
  slot: "pet-look",
  species,
  name: "Tiny Climber",
  description:
    "A climbing hat, a backpack and a coil of rope bigger than the climber. Clear floor 20 of the Spire and it's yours",
  rarity: "epic",
  drawn: DRAWN_FLOORS.has(20),
});

export const SPIRE_ITEMS: readonly SpireItem[] = [
  look(
    10,
    "spire-stairwell-frame",
    "Stairwell frame",
    "frame",
    "rare",
    "Stone steps wind round your picture, with one violet lamp left on in the corner. Clear floor 10 of the Spire and it's yours",
  ),
  tinyClimber("sproutling"),
  tinyClimber("quillpup"),
  tinyClimber("shellkin"),
  look(
    30,
    "spire-going-up-entrance",
    "Going Up entrance",
    "entrance",
    "epic",
    "An old brass elevator creaks up on its cable, goes ding, and slides its gate open for you. Clear floor 30 of the Spire and it's yours",
  ),
  look(
    40,
    "spire-rooftop-aura",
    "Rooftop aura",
    "aura",
    "epic",
    "You stand on top of a round tower, and a little bird naps on the battlements. Clear floor 40 of the Spire and it's yours",
  ),
  look(
    50,
    "spire-honor-guard-victory",
    "Guard of Honor",
    "victory",
    "legendary",
    "Two rows of empty armor raise their swords to you, and one of them drops its helmet. Clear floor 50 of the Spire and it's yours",
  ),
  look(
    60,
    "spire-top-floor-frame",
    "Top Floor frame",
    "frame",
    "legendary",
    "Marble steps, gold rails and every window lit: the good end of the stairwell. Clear floor 60 of the Spire and it's yours",
  ),
  look(
    70,
    "spire-summit-victory",
    "The Summit",
    "victory",
    "mythical",
    "A seven-story lighthouse lights up floor by floor, then sweeps its beam across the sky. Clear floor 70 of the Spire and it's yours",
  ),
];
const isLook = (i: SpireItem): i is SpireLookItem => i.slot !== "pet-look";

/** The drawn prizes: all a player may see, get or wear. */
export const drawnSpireItems = (items = SPIRE_ITEMS) =>
  items.filter((i) => i.drawn);
/** The drawn pieces worn on a fighter (journey.ts, REWARD_ITEMS). */
export const SPIRE_LOOK_ITEMS = drawnSpireItems().filter(isLook);
/**
 * The next prize for a climber whose highest floor is `highest`: the pieces
 * of the nearest floor above that has any out (floor 20 gives three pet looks
 * together). None once every prize is won, or while none is drawn.
 */
export function nextSpirePrize(highest: number, items = SPIRE_ITEMS) {
  const ahead = drawnSpireItems(items).filter((i) => i.floor > highest);
  if (!ahead.length) return undefined;
  const floor = Math.min(...ahead.map((i) => i.floor));
  return { floor, items: ahead.filter((i) => i.floor === floor) };
}
/** What a floor's first clear gives now. */
export const spireItemsAt = (floor: number, items = SPIRE_ITEMS) =>
  drawnSpireItems(items).filter((i) => i.floor === floor);
