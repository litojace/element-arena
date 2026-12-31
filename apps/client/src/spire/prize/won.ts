/** Which prizes a climb won you, from what the server saved. */
import type { PetSpecies } from "../../../../../packages/shared/src/pets";
import type { SpireState } from "../../../../../packages/shared/src/spire";
import {
  drawnSpireItems,
  type SpireItem,
} from "../../../../../packages/shared/src/spire-items";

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
 * The won pieces to hand over, one popup each. A look for three pets is one,
 * for the pet you have (none awake: the first).
 */
export function wonPrizes(
  ids: readonly string[],
  pets: readonly PetSpecies[],
  items: readonly SpireItem[] = drawnSpireItems(),
): SpireItem[] {
  const won = ids.flatMap((id) => items.find((i) => i.id === id) ?? []);
  const looks = won.filter((i) => i.slot === "pet-look");
  const pet =
    pets
      .map((species) => looks.find((l) => l.species === species))
      .find((l) => l !== undefined) ?? looks[0];
  return won.filter((i) => i.slot !== "pet-look" || i === pet);
}
