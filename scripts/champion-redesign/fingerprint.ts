// Prints one hash of everything the game draws for its champions: every
// look, view and part, with its crop, joint and ground. Run on main and on
// this branch: the same hash means the demo changes nothing players see.
//   npx tsx scripts/champion-redesign/fingerprint.ts
import { createHash } from "node:crypto";
import {
  lookDrawings,
  rigLooks,
} from "../../apps/client/src/animation/rig-drawings";
import { partLayout } from "../../apps/client/src/animation/assets";
import { groundDrop } from "../../apps/client/src/ground";

const hash = createHash("sha256");
let drawings = 0;
for (const look of rigLooks()) {
  hash.update(`${look.key} ${groundDrop(look.id)}`);
  for (const { dir, part, draw } of lookDrawings(look)) {
    hash.update(JSON.stringify(partLayout(look.id, part, dir, look.look)));
    for (const art of draw) {
      hash.update(art("0 0 200 200"));
      drawings++;
    }
  }
}
console.log(`${drawings} drawings: ${hash.digest("hex")}`);
