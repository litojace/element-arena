// The ideas in their own raids, before any has a rig (one-picture.ts).
import { SNOOZAKU_A } from "../../../apps/client/src/boss-redesign/snoozaku/design-a";
import type { SnoozakuDesign } from "../../../apps/client/src/boss-redesign/snoozaku/design";
import { TIDELOTL_A } from "../../../apps/client/src/boss-redesign/tidelotl/design-a";
import type { TidelotlDesign } from "../../../apps/client/src/boss-redesign/tidelotl/design";
import { TWINS_PLUG } from "../../../apps/client/src/boss-redesign/twins-plug/design-plug";
import type { TwinsDesign } from "../../../apps/client/src/boss-redesign/twins/design";
import { TWIN_FLOAT } from "../../../apps/client/src/boss-vector-twins";
import { onePicture } from "../one-picture";
import { IDEAS } from "./ideas";

const BOX: [number, number, number, number] = [-200, -310, 200, 130];
const still = { joints: [], temper: undefined, runs: undefined };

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

/** Fizz's picture and Crackle's, by their place in the battle's pair. */
const TWIN_PICTURES = ["fizz", "crackle"] as const;
/** Each twin its own one picture, its feet on the floor under where today's floats. */
export const twinsIdea = (idea: string): TwinsDesign => {
  const { face } = TWINS_PLUG.build;
  return {
    name: `${idea}-idea`,
    build: {
      face: (...asked) => ({ ...face(...asked), placements: [] }),
      behind: ({ twin, raw }) =>
        raw("whole", `${TWIN_PICTURES[twin]}_0`, 0, TWIN_FLOAT),
      over: () => {},
    },
    pieces: () =>
      TWIN_PICTURES.flatMap((who) =>
        onePicture({
          paint: IDEAS[`${idea}-${who}`],
          size: 0.74,
          floor: 0,
          box: [-105, -215, 105, 35],
          q: 2,
          as: [who],
        })().slice(0, 1),
      ),
  };
};
