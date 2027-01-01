import { expect, test } from "@playwright/test";
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../packages/shared/src/pets";
import { designOf } from "../../apps/client/src/pet-redesign/in-use";
import { hiddenBehind } from "../../scripts/pets/redesign/behind";

/*
 * What stands higher than a pet's back (a hat, a horn, a curl) shows over it
 * from behind too. Measured on the drawings alone.
 */
/** Looks it doesn't hold for, each with why. */
const EXCEPT: Readonly<Record<string, string>> = {};

for (const species of PET_SPECIES_IDS)
  for (const id of Object.keys(designOf(species, "new")!.looks ?? {}))
    test(`${id}: what rises over its back shows from behind`, async ({
      page,
    }) => {
      test.skip(id in EXCEPT, EXCEPT[id]);
      expect(await hiddenBehind(page, PET_SKIN_BY_ID[id]!)).toEqual([]);
    });
