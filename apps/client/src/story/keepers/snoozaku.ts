/**
 * Chapter 4's phase, "Its Dream", on screen (docs/story/chapter-4.md on
 * claude/story-design, section 8; the server's
 * apps/server/src/story/keepers/snoozaku-dream.ts): Snoozaku falls all the
 * way asleep, the player leads the allies over its dream's runes, and the
 * last step is the mochi on Astrabun's mortar.
 *
 * - the boss bar's title reads "· DREAMING", and counts the lit steps;
 * - the Dreamer's strip and plaque show the mochi after the runes
 *   (dreamSigns, packages/shared/src/raid-somnara.ts);
 * - nothing says what the mochi is, until the player has lost two dreams:
 *   then the green answer arrow points at the mortar on the last step.
 *
 * What the dream paints on the deck: snoozaku-dream-art.ts.
 */
import { SOMNARA } from "../../../../../packages/shared/src/raid";
import type { RaidState } from "../../../../../packages/shared/src/raid";
import { ITS_DREAM } from "../../../../../packages/shared/src/story/its-dream";
import type { KeeperView } from "./keeper-view";

/** The lost dreams after which the answer arrow shows. */
export const MOCHI_ARROW_AFTER = 2;

/** Whether Snoozaku sleeps through its story phase now, has woken from it, or isn't in one. */
export function storySleep(raid: RaidState): "asleep" | "awake" | undefined {
  const { holding, done = 0, of } = raid.story ?? {};
  if (!holding || raid.boss !== "somnara") return undefined;
  return of && done >= of ? "awake" : "asleep";
}

/** The mochi is what's left to step. */
export const mochiIsNext = (raid: RaidState) =>
  !!raid.story?.holding && raid.dream?.step === ITS_DREAM.runes;

export const SNOOZAKU_VIEW: KeeperView = {
  holding: "story.keeper.dreaming",
  answer(raid, from) {
    if ((raid.story?.tries ?? 0) < MOCHI_ARROW_AFTER || !mochiIsNext(raid))
      return undefined;
    const { x, y, radius } = ITS_DREAM.mortar;
    return Math.hypot(from.x - x, from.y - y) > radius ? { x, y } : undefined;
  },
};

/** A pad's place, for the steps the player has begun. */
export const padAt = (rune: string) =>
  SOMNARA.pads.find((p) => p.rune === rune);
