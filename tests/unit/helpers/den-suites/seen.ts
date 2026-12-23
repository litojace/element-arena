// How much of one at rest the fighters may hide (docs/den-keepers.md, "Between
// the fighters"), by sight.ts's measure, which reads up to 0.1 more than the
// drawings' own pixels do.
import { onTrack } from "../../../../apps/client/src/story/den-keepers/minds/ways";
import { SEEN_SITTING } from "../../../../apps/client/src/story/den-keepers/minds/stops";
import type { Slot } from "../../../../apps/client/src/story/den-keepers/rooms/slots";
import { WELL_SEEN } from "../../../../apps/client/src/story/den-keepers/sight";
import type { Den } from "../den-lives";

/** Three fifths of the drawing at most. */
const PARTY = 0.67;
/**
 * No clear floor for the last of four who can only be on it: two wide heads
 * and the seat's words leave 210 units of a 4:3 screen, a body being 104; and
 * in the treehouse nobody stays under the backpack either.
 */
const CROWDED: Partial<Record<Den, Record<string, number>>> = {
  tree: {
    "1024x768/1": 0.42,
    "1440x900/1": 0.4,
    "1024x768/2": 0.88,
    "1440x900/2": 0.75,
  },
  dojo: { "1024x768/2": 0.78 },
};

export function mostHidden(den: Den, stage: string, at: Slot) {
  const crowded = CROWDED[den]?.[stage];
  if (!stage.endsWith("/1")) return crowded ?? PARTY;
  if (onTrack(at)) return SEEN_SITTING;
  // Alone everyone is well seen; in the air or on a wall it may be behind an
  // ear.
  return at.surface.kind === "floor" ? (crowded ?? WELL_SEEN) : 0.6;
}
