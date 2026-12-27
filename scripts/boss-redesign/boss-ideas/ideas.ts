// The bosses' own ideas by name, each painted from the front about the floor
// under it. What a name draws is all the sheets and the raid need to know.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintQuiff } from "./tidelotl/quiff";
import { paintMouthful } from "./tidelotl/mouthful";
import { paintUnshorn } from "./cragmuff/unshorn";

export const IDEAS: Record<string, (ctx: Ctx) => void> = {
  quiff: paintQuiff,
  mouthful: paintMouthful,
  unshorn: paintUnshorn,
};
