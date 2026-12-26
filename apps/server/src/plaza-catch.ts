import { randomUUID } from "node:crypto";
import {
  PLAZA_FISH_BY_ID,
  PLAZA_FISH_RARITY,
  PLAZA_GIFT,
  plazaFishPrize,
  type PlazaRecord,
} from "../../../packages/shared/src/plaza.js";

/** Who landed it: the fish their browser knows (PLAZA_FISH_KNOWN) and the
 * champion they are playing. */
export interface Angler {
  known: number;
  character: string;
}

/**
 * A landed fish as the database hears it (arena_plaza_record, "fish"): its
 * first-catch coins and gift box by its rarity, whether the landing was
 * perfect, and the prize it brought, rolled here. A browser that doesn't
 * know the prizes (apps 1.0 to 1.2) rolls none: it could not show one.
 * Each catch has a receipt of its own, so one sent again pays nothing more.
 */
export function catchRecord(
  landed: { fish: string; perfect: boolean },
  angler: Angler | undefined,
  random: () => number = Math.random,
  receipt: string = randomUUID(),
): Omit<PlazaRecord, "player"> {
  const { rarity } = PLAZA_FISH_BY_ID[landed.fish],
    prize =
      angler && angler.known >= 2 ? plazaFishPrize(random(), rarity) : null;
  return {
    kind: "fish",
    ref: landed.fish,
    receipt,
    coins: PLAZA_FISH_RARITY[rarity].firstCoins,
    gift: PLAZA_GIFT.fishRarities.includes(rarity),
    ...(landed.perfect ? { perfect: true } : {}),
    ...(prize ? { prize, character: angler!.character } : {}),
  };
}
