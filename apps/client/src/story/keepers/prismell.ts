/**
 * Chapter 5's phase, "Gray Is a Color", on screen (docs/story/chapter-5.md
 * on claude/story-design, section 8; the server's
 * apps/server/src/story/keepers/gray-is-a-color.ts): Prismell curls up
 * before the sunburst window and won't dim, and the player holds its light
 * on the glass.
 *
 * - the boss bar's title reads "· SHINING", and counts the lit panes;
 * - the green answer arrow points at the player's ring while they stand
 *   outside it: nothing starts until they are in.
 *
 * What the phase paints on the court: prismell-fx.ts. The light itself is
 * the raid's own beam (`raid.lightLinks`).
 */
import type { RaidState } from "../../../../../packages/shared/src/raid";
import {
  GRAY_IS_A_COLOR as G,
  inGlassRing,
} from "../../../../../packages/shared/src/story/gray-is-a-color";
import type { KeeperView } from "./keeper-view";

/** What Prismell's light does in its story phase: all the way up, gone into the glass, or no phase. */
export function storyShine(raid: RaidState): "shining" | "dimmed" | undefined {
  if (raid.boss !== "prismatail" || !raid.story?.holding) return undefined;
  return raid.story.glass?.wonAt === undefined ? "shining" : "dimmed";
}

export const PRISMELL_VIEW: KeeperView = {
  holding: "story.keeper.shining",
  answer: (raid, from) =>
    storyShine(raid) === "shining" && !inGlassRing(from)
      ? { x: G.ring.x, y: G.ring.y }
      : undefined,
};
