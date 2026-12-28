import { CRAGMUFF } from "./cragmuff";
import type { Poster } from "../poster";
import { LUMIWICK } from "./lumiwick";
import { PRISMELL } from "./prismell";
import { STORM_TWINS } from "./storm-twins";

/** The posters painted here, by the boss's id. */
export const POSTERS: Record<string, Poster> = {
  grumblecrag: CRAGMUFF,
  emberwing: LUMIWICK,
  prismatail: PRISMELL,
  "storm-twins": STORM_TWINS,
};
