import { expect, test } from "@playwright/test";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../packages/shared/src/pets";
import { designOf } from "../../apps/client/src/pet-redesign/in-use";
import { LOOK_VIEWS, lookFaults } from "../../scripts/pets/redesign/overlap";

/*
 * A pet's 2.0 look stays clear of its eyes and mouth and stays on its body,
 * in every view and all through its moves (owner, 30 Dec 2026: "chỉnh sửa kĩ
 * góc nghiêng để ko bị sự cố chèn ép đè nhau"). Measured on the drawings
 * alone: no page of the game is opened.
 */
const LOOKS = PET_SPECIES_IDS.flatMap((species) =>
  Object.keys(designOf(species, "new")!.looks ?? {}),
);

for (const id of LOOKS)
  test(`${id}: no piece over its face or off its body`, async ({ page }) => {
    const faults: string[] = [];
    for (const view of LOOK_VIEWS)
      faults.push(...(await lookFaults(page, PET_SKIN_BY_ID[id]!, view)));
    expect(faults).toEqual([]);
  });
