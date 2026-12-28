import { CRAGMUFFS } from "./cragmuff";
import type { Poster } from "../poster";
import { INKPURR } from "./inkpurr";
import { LUMIWICK } from "./lumiwick";
import { PRISMELL } from "./prismell";
import { SNOOZAKU } from "./snoozaku";
import { STORM_TWINS } from "./storm-twins";
import { LEADS } from "./tidelotl/leads";
import { RIDES } from "./tidelotl/rides";
import { RISES } from "./tidelotl/rises";

/** The posters painted here, by the boss's id. */
export const POSTERS: Record<string, Poster> = {
  ...Object.fromEntries(
    CRAGMUFFS.map((poster, i) => [`grumblecrag-${i + 1}`, poster]),
  ),
  gloomshade: INKPURR,
  emberwing: LUMIWICK,
  prismatail: PRISMELL,
  somnara: SNOOZAKU,
  "storm-twins": STORM_TWINS,
  "tidewyrm-a": LEADS,
  "tidewyrm-b": RIDES,
  "tidewyrm-c": RISES,
};
