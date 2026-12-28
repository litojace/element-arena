// The bosses' own ideas by name, each painted from the front about the floor
// under it. What a name draws is all the sheets and the raid need to know.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintCrowned } from "./cragmuff/crowned";
import { paintBath } from "./tidelotl/bath";
import { paintDiver } from "./tidelotl/diver";
import { paintQuiff } from "./tidelotl/quiff";
import { paintMouthful } from "./tidelotl/mouthful";
import { paintAlarm } from "./snoozaku/alarm";
import { paintBed } from "./snoozaku/bed";
import { paintBalloon } from "./snoozaku/balloon";
import { paintBurrito } from "./snoozaku/burrito";
import { VACUUM } from "./snoozaku/vacuum/moods";
import { paintUnshorn } from "./cragmuff/unshorn";
import { CASTLE } from "./things/castle";
import { CLAM } from "./things/clam";
import { MOON } from "./things/moon";
import { PILLOW } from "./things/pillow";

export const IDEAS: Record<string, (ctx: Ctx) => void> = {
  alarm: paintAlarm,
  balloon: paintBalloon,
  bed: paintBed,
  bath: paintBath,
  burrito: paintBurrito,
  crowned: paintCrowned,
  diver: paintDiver,
  quiff: paintQuiff,
  mouthful: paintMouthful,
  unshorn: paintUnshorn,
  ...VACUUM,
  ...CASTLE,
  ...CLAM,
  ...MOON,
  ...PILLOW,
};
