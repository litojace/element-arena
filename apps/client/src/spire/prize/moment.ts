/** A prize a climb won, as the "It's yours!" popup shows it. */
import {
  PET_SKIN_BY_ID,
  type PetSpecies,
} from "../../../../../packages/shared/src/pets";
import type { SpireItem } from "../../../../../packages/shared/src/spire-items";
import { t } from "../../i18n";
import type { BoughtMoment } from "../../screens/bought/bought-view";
import { petMoment, shopMoment } from "../../screens/bought/shop-moments";
import { fitView, type FitData } from "../../screens/fitting-room-view";
import type { CharacterId } from "@arena/shared";

/** Whose moment it is: their fighter, what it wears, and their pets. */
export interface PrizeOwner {
  champion: CharacterId;
  /** Pets you have woken, the one that follows you first. */
  pets: readonly PetSpecies[];
  worn: Pick<FitData, "economy" | "look" | "avatar" | "low">;
}

/** Said as a purchase is, but for where it comes from: the floor that gave it. */
export function prizeMoment(item: SpireItem, who: PrizeOwner): BoughtMoment {
  const source = t("spire.prize.source", { floor: item.floor });
  if (item.slot === "pet-look") {
    const awake = who.pets.includes(item.species),
      moment = petMoment(PET_SKIN_BY_ID[item.id], awake);
    // Still asleep: the note says how to get to wear it.
    return awake ? { ...moment, note: source } : moment;
  }
  return {
    ...shopMoment([item.id], fitView("shop", who.champion), {
      ...who.worn,
      progress: null,
    }),
    note: source,
  };
}
