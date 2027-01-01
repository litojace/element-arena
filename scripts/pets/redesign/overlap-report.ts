// Prints where a 2.0 look's pieces cover the face or leave the body:
//   npx tsx scripts/pets/redesign/overlap-report.ts [skin id,...]
import {
  PET_SKIN_BY_ID,
  PET_SPECIES_IDS,
} from "../../../packages/shared/src/pets";
import { designOf } from "../../../apps/client/src/pet-redesign/in-use";
import { withPage } from "../../champion-redesign/browser";
import { LOOK_VIEWS, lookFaults } from "./overlap";

const ids =
  process.argv[2]?.split(",") ??
  PET_SPECIES_IDS.flatMap((species) =>
    Object.keys(designOf(species, "new")!.looks ?? {}),
  );
await withPage({ width: 300, height: 300 }, async (page) => {
  for (const id of ids)
    for (const view of LOOK_VIEWS) {
      const faults = await lookFaults(page, PET_SKIN_BY_ID[id]!, view);
      console.log(`${id} ${view}: ${faults.length || "clear"}`);
      for (const fault of faults) console.log(`  ${fault}`);
    }
});
