import type { Poster } from "../poster";
import { LUMIWICK } from "./lumiwick";
import { STORM_TWINS } from "./storm-twins";

/** The posters painted here, by the boss's id. */
export const POSTERS: Record<string, Poster> = {
  emberwing: LUMIWICK,
  "storm-twins": STORM_TWINS,
};
