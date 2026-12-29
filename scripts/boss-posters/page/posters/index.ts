import { CRAGMUFF } from "./cragmuff";
import type { Poster } from "../poster";
import { INKPURR } from "./inkpurr";
import { LUMIWICK } from "./lumiwick";
import { PRISMELL } from "./prismell";
import { SNOOZAKU } from "./snoozaku";
import { STORM_TWINS } from "./storm-twins";
import { TIDELOTL } from "./tidelotl";

/** The posters painted here, by the boss's id. */
export const POSTERS: Record<string, Poster> = {
  grumblecrag: CRAGMUFF,
  gloomshade: INKPURR,
  emberwing: LUMIWICK,
  prismatail: PRISMELL,
  somnara: SNOOZAKU,
  "storm-twins": STORM_TWINS,
  tidewyrm: TIDELOTL,
};
