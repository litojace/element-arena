/**
 * An ally's ultimate cast on a story cue, with its line: the fight's moment
 * decides when, not the ally's meter, so the cue fills it. The line is said
 * once the cast has gone off, since the raid may word the same moment
 * itself as it lands.
 */
import {
  CHARACTERS,
  RULES,
  ULT_SLOT,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import type { StoryLine } from "../../../../../packages/shared/src/story/lines.js";
import type { Point } from "../../court-route.js";
import type { RaidStoryContext } from "../../raid-story.js";

/** After the cast's own time, the raid's words for it are out (s). */
const SAID_AFTER = 0.15;

export function trickOnCue(line: StoryLine) {
  let cued = false;
  let sayAt: number | undefined;
  return {
    /** Its moment: the ally casts as soon as it can. */
    cue() {
      cued = true;
    },
    /**
     * The ally's input this tick, while the trick has something to do:
     * `at`, where it is aimed. Otherwise undefined: it moves as it would.
     */
    act(
      { arena }: RaidStoryContext,
      bot: Fighter,
      input: Input,
      at: Point,
    ): Input | undefined {
      if (sayAt !== undefined && arena.time >= sayAt) {
        sayAt = undefined;
        arena.raid.message = line;
      }
      const ultimate = CHARACTERS[bot.character].skills[ULT_SLOT]!;
      // Aimed through the whole charge: the cast goes where it looks at its end.
      const casting = bot.charge?.skill === ULT_SLOT;
      if (casting && cued) {
        cued = false;
        sayAt = arena.time + (ultimate.cast ?? 0) + SAID_AFTER;
      }
      if (!cued && !casting) return undefined;
      if (!casting) bot.ult = RULES.ultMax;
      return {
        ...input,
        dx: 0,
        dy: 0,
        basic: false,
        dash: false,
        skill: casting ? -1 : ULT_SLOT,
        aimX: at.x,
        aimY: at.y,
      };
    },
  };
}
export type TrickOnCue = ReturnType<typeof trickOnCue>;
