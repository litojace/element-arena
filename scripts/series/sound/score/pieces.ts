/** The scored pieces by name, as music.ts plays them: the moments they need
 *  come with their cue. */
import type { Stretch } from "../../engine/scene";
import { fromDb, RATE } from "../dsp";
import { onPhone, together, windows } from "../heard";
import type { Stereo } from "../mix";
import type { Played, Time } from "../tune";
import { FIRST_PUSH, inOrder, KITCHEN, SECOND_PUSH, type Marks } from "./marks";
import { kitchenCaper } from "./kitchen-caper";
import { kitchenFuse } from "./kitchen-fuse";
import { firstPushCaper, secondPushCaper } from "./push-caper";
import { firstPushFuse, secondPushFuse } from "./push-fuse";

/** How loud each is on a phone as a whole, in dB, silence left out: the same
 *  as the kitchen's other pieces (music-kitchen.ts). */
const LEVEL_DB = -21,
  HEARD_DB = -50;
function leveled(ears: Stereo): Stereo {
  const heard = windows(
      [onPhone(ears[0]), onPhone(ears[1])],
      0,
      ears[0].length / RATE,
    ).filter(({ db }) => db > HEARD_DB),
    gain = fromDb(LEVEL_DB - together(heard));
  return [ears[0].map((v) => v * gain), ears[1].map((v) => v * gain)];
}
const scored =
  <Name extends string>(
    names: readonly Name[],
    plays: (
      seconds: number,
      marks: Marks<Name>,
      words: readonly Stretch[],
    ) => Stereo,
  ) =>
  ({ seconds, marks, words = [] }: Time): Played => {
    const ears = leveled(plays(seconds, inOrder(names, marks), words));
    return { sound: ears[0], other: ears[1], lastNote: seconds };
  };

export const SCORED_PIECES: Readonly<Record<string, (time: Time) => Played>> = {
  "caper-kitchen": scored(KITCHEN, kitchenCaper),
  "fuse-kitchen": scored(KITCHEN, kitchenFuse),
  "caper-first-push": scored(FIRST_PUSH, firstPushCaper),
  "caper-second-push": scored(SECOND_PUSH, secondPushCaper),
  "fuse-first-push": scored(FIRST_PUSH, firstPushFuse),
  "fuse-second-push": scored(SECOND_PUSH, secondPushFuse),
};
