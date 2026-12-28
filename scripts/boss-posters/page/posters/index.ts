import { CRAGMUFF } from "./cragmuff";
import type { Poster } from "../poster";
import { LUMIWICK } from "./lumiwick";
import { PRISMELL } from "./prismell";
import { STORM_TWINS } from "./storm-twins";
import { STORM_TWINS_ARCH } from "./storm-twins/arch";

/** The posters painted here, by the boss's id. */
export const POSTERS: Record<string, Poster> = {
  grumblecrag: CRAGMUFF,
  emberwing: LUMIWICK,
  prismatail: PRISMELL,
  "storm-twins": STORM_TWINS,
  /** Version B, until the owner chooses. */
  "storm-twins-arch": STORM_TWINS_ARCH,
};
