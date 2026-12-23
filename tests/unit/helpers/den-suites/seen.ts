// How much of one at rest the fighters may hide (docs/den-keepers.md, "Between
// the fighters"), by sight.ts's measure, which reads up to 0.1 more than the
// drawings' own pixels do.
import { onTrack } from "../../../../apps/client/src/story/den-keepers/minds/ways";
import { SEEN_SITTING } from "../../../../apps/client/src/story/den-keepers/minds/stops";
import type { Slot } from "../../../../apps/client/src/story/den-keepers/rooms/slots";
import { WELL_SEEN } from "../../../../apps/client/src/story/den-keepers/sight";
import type { BodyId } from "../../../../apps/client/src/story/den-keepers/who";
import type { Den } from "../den-lives";

/** Half of the drawing at most. */
const PARTY = 0.5;
/**
 * Alone there: nobody stays under the treehouse's backpack, and what is left
 * of the floor on a screen this narrow is a little short for four.
 */
const CROWDED: Partial<Record<Den, Record<string, number>>> = {
  tree: { "1024x768/1": 0.42, "1440x900/1": 0.4 },
};

/** Where two of those on the floor have no place on a desktop. */
const FULL = ["roof 1440x900/4", "tree 1440x900/2"];

/**
 * Those who may have no place on a stage: with friends in, the largest
 * fighters leave no floor for the sleeper on some, and on a 4:3 tablet not
 * for four (LEAD, 23 Dec: better seven seen well than one hat on a head).
 */
export function mayBeAway(den: Den, stage: string): readonly BodyId[] {
  if (stage.endsWith("/1")) return [];
  if (stage.startsWith("1024"))
    return ["somnara", "grumblecrag", "tidewyrm", "prismatail"];
  // Some leave no gap for the ram either.
  return FULL.includes(`${den} ${stage}`)
    ? ["somnara", "grumblecrag"]
    : ["somnara"];
}

export function mostHidden(den: Den, stage: string, at: Slot) {
  if (!stage.endsWith("/1")) return PARTY;
  if (onTrack(at)) return SEEN_SITTING;
  // Alone everyone is well seen; in the air or on a wall it may be behind an
  // ear.
  return at.surface.kind === "floor"
    ? (CROWDED[den]?.[stage] ?? WELL_SEEN)
    : 0.6;
}
