/**
 * What a climb won, handed over on the reward reveal once the results have
 * landed: each prize with Equip now, so it goes on right there.
 */
import type { CharacterId } from "@arena/shared";
import {
  PETS,
  PET_SKIN_BY_ID,
  type PetSpecies,
} from "../../../../../packages/shared/src/pets";
import type { RaidSlot } from "../../../../../packages/shared/src/raid";
import type { SpireState } from "../../../../../packages/shared/src/spire";
import {
  drawnSpireItems,
  type SpireItem,
} from "../../../../../packages/shared/src/spire-items";
import { cosmeticName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { queueRewardReveal, type RevealItem } from "../../reward-reveal";

/** The results come first, as after a raid clear's own rewards. */
const AFTER_RESULTS_MS = 1800;

/** Who can wear what: your pets, and how a piece is put on. */
export interface PrizeWearer {
  /** Pets you have woken, the one that follows you first. */
  pets: readonly PetSpecies[];
  wearLook(slot: RaidSlot, id: string): Promise<void>;
  wearPetLook(id: string): Promise<void>;
}

/** The ids `myId` won on this climb, once every floor's saving has ended. */
export function wonOn(s: Pick<SpireState, "saves">, myId: string): string[] {
  if (s.saves.some((v) => v.status === "saving")) return [];
  return s.saves.flatMap((v) =>
    (v.claims ?? [])
      .filter((c) => c.playerId === myId)
      .flatMap((c) => c.items ?? []),
  );
}

/**
 * The won pieces as the reveal's cards. A look for three pets is one card,
 * for the pet you have; with none awake it says how to get to wear it.
 */
export function prizeCards(
  ids: readonly string[],
  pets: readonly PetSpecies[],
  items: readonly SpireItem[] = drawnSpireItems(),
): RevealItem[] {
  const won = ids.flatMap((id) => items.find((i) => i.id === id) ?? []);
  const looks = won.filter((i) => i.slot === "pet-look");
  const pet =
    pets
      .map((species) => looks.find((l) => l.species === species))
      .find((l) => l !== undefined) ?? looks[0];
  return won
    .filter((i) => i.slot !== "pet-look" || i === pet)
    .map((i) => {
      const name = cosmeticName(i.id) ?? i.name;
      return {
        id: i.id,
        slot: i.slot,
        name,
        source: t("spire.prize.source", { floor: i.floor }),
        ...(i.slot === "pet-look" && !pets.includes(i.species)
          ? {
              cantWear: t("fighters.pet.wakeToTake", {
                skin: name,
                pet: PETS[i.species].name,
              }),
            }
          : {}),
      };
    });
}

const shown = new Set<string>();
/** Called at every drawing of the results: each prize is handed over once. */
export function showSpirePrizes(
  s: Pick<SpireState, "saves">,
  me: { id: string; character: CharacterId },
  who: PrizeWearer,
) {
  const fresh = prizeCards(wonOn(s, me.id), who.pets).filter(
    (r) => !shown.has(`${me.id}:${r.id}`),
  );
  if (!fresh.length) return;
  for (const r of fresh) shown.add(`${me.id}:${r.id}`);
  setTimeout(
    () =>
      void queueRewardReveal(fresh, me.character, document.body, (r) =>
        r.id in PET_SKIN_BY_ID
          ? who.wearPetLook(r.id)
          : who.wearLook(r.slot as RaidSlot, r.id),
      ),
    AFTER_RESULTS_MS,
  );
}
