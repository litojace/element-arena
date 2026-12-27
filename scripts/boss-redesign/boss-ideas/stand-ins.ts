// The ideas in their own raids, before any has a rig (one-picture.ts).
import { CROWNED_BUILD } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/build";
import type { CragmuffDesign } from "../../../apps/client/src/boss-redesign/cragmuff/design";
import { SNOOZAKU_A } from "../../../apps/client/src/boss-redesign/snoozaku/design-a";
import type { SnoozakuDesign } from "../../../apps/client/src/boss-redesign/snoozaku/design";
import { TIDELOTL_A } from "../../../apps/client/src/boss-redesign/tidelotl/design-a";
import type { TidelotlDesign } from "../../../apps/client/src/boss-redesign/tidelotl/design";
import { onePicture } from "../one-picture";
import { IDEAS } from "./ideas";

const BOX: [number, number, number, number] = [-190, -290, 190, 90];
const still = { joints: [], temper: undefined, runs: undefined };

export const cragmuffIdea = (idea: string): CragmuffDesign => ({
  name: `${idea}-idea`,
  build: { ...CROWNED_BUILD, ...still, crowned: false },
  pieces: onePicture({
    paint: IDEAS[idea],
    size: 0.9,
    floor: 12,
    box: BOX,
    q: 1,
    as: ["body", "bodyR"],
  }),
});
export const tidelotlIdea = (idea: string): TidelotlDesign => ({
  name: `${idea}-idea`,
  build: { ...TIDELOTL_A.build, ...still },
  pieces: onePicture({
    paint: IDEAS[idea],
    size: 0.9,
    floor: 60,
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
    floor: 26,
    box: BOX,
    q: 1,
  }),
});
