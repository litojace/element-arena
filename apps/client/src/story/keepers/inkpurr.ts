/**
 * Chapter 3's phase, "Lights On", on screen (docs/story/chapter-3.md,
 * section 8; the server's apps/server/src/story/keepers/inkpurr/): the boss
 * bar's title reads "· HIDING" over the count of seconds in the light. The
 * lantern and its posts are inkpurr-lantern-art.ts, the bodies
 * inkpurr-bodies.ts: the Lantern Yard draws both on its own layers.
 */
import type { KeeperView } from "./keeper-view";

export const INKPURR_VIEW: KeeperView = { holding: "story.keeper.hiding" };
