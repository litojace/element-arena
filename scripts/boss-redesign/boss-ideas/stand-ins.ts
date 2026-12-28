// The ideas in their own raids, before any has a rig (one-picture.ts).
import { CRAGMUFF_A } from "../../../apps/client/src/boss-redesign/cragmuff/design-a";
import type { CragmuffDesign } from "../../../apps/client/src/boss-redesign/cragmuff/design";
import { SNOOZAKU_A } from "../../../apps/client/src/boss-redesign/snoozaku/design-a";
import type { SnoozakuDesign } from "../../../apps/client/src/boss-redesign/snoozaku/design";
import { TIDELOTL_A } from "../../../apps/client/src/boss-redesign/tidelotl/design-a";
import type { TidelotlDesign } from "../../../apps/client/src/boss-redesign/tidelotl/design";
import { onePicture } from "../one-picture";
import { IDEAS } from "./ideas";

const BOX: [number, number, number, number] = [-200, -310, 200, 130];
const still = { joints: [], temper: undefined, runs: undefined };

export const cragmuffIdea = (idea: string): CragmuffDesign => ({
  name: `${idea}-idea`,
  build: { ...CRAGMUFF_A.build, ...still },
  pieces: onePicture({
    paint: IDEAS[idea],
    size: 0.9,
    floor: 12,
    box: BOX,
    q: 1,
    as: ["body", "bodyR"],
  }),
});
/** The first round's are smaller, to keep the quiff clear of the raid's top line. */
const TIDE_SIZE: Record<string, number> = {
  bath: 0.92,
  diver: 0.92,
  clam: 0.86,
  castle: 0.9,
};
/** Their pool ends where the battle cuts a body off at the water. */
export const tidelotlIdea = (idea: string): TidelotlDesign => ({
  name: `${idea}-idea`,
  build: { ...TIDELOTL_A.build, ...still },
  pieces: onePicture({
    paint: IDEAS[idea],
    size: TIDE_SIZE[idea] ?? 0.78,
    floor: 17,
    box: BOX,
    q: 1,
  }),
});
export const snoozakuIdea = (idea: string): SnoozakuDesign => ({
  name: `${idea}-idea`,
  build: { ...SNOOZAKU_A.build, ...still },
  pieces: onePicture({
    paint: IDEAS[idea],
    size: 0.9,
    floor: 10,
    box: BOX,
    q: 1,
  }),
});
