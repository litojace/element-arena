// The bosses' own ideas by name, each painted from the front about the floor
// under it. What a name draws is all the sheets and the raid need to know.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintCrowned } from "./cragmuff/crowned";
import { paintQuiff } from "./tidelotl/quiff";
import { paintMouthful } from "./tidelotl/mouthful";
import { paintBalloon } from "./snoozaku/balloon";
import { paintBurrito } from "./snoozaku/burrito";
import { paintUnshorn } from "./cragmuff/unshorn";

export const IDEAS: Record<string, (ctx: Ctx) => void> = {
  balloon: paintBalloon,
  burrito: paintBurrito,
  crowned: paintCrowned,
  quiff: paintQuiff,
  mouthful: paintMouthful,
  unshorn: paintUnshorn,
};
