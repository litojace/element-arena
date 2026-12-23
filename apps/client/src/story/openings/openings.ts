/**
 * A stage's own opening: a few of its comic's lines, said in the room
 * before the clock starts, for a player who skipped that comic or comes
 * back to the stage (docs/story/finale.md on claude/story-design, "Every
 * stage stands without its comic"). The words are the comic's own keys, so
 * no language gets a second script.
 *
 * A chapter adds a row here; when it is said is opening-heard.ts, and how
 * it looks opening-strip.ts.
 */
import type { CharacterId } from "@arena/shared";
import type { StoryStageId } from "../../../../../packages/shared/src/story/types";
import type { MessageKey } from "../../i18n";

export interface OpeningLine {
  who: CharacterId;
  line: MessageKey;
}

export interface StageOpening {
  /** The comic it stands in for: whoever just read it goes straight in. */
  standsFor: string;
  lines: readonly [OpeningLine, ...OpeningLine[]];
  /** What the player answers after the last line: their one choice. */
  reply?: MessageKey;
}

export const STAGE_OPENINGS: Readonly<
  Partial<Record<StoryStageId, StageOpening>>
> = {
  "c1-t1": {
    standsFor: "ch1.opening",
    lines: [{ who: "wombolder", line: "story.ch1.opening.newOnes" }],
    reply: "story.ch1.opening.bringIt",
  },
  "c2-t1": {
    standsFor: "ch2.opening",
    lines: [
      { who: "tidefin", line: "story.ch2.opening.sameSeal" },
      { who: "tidefin", line: "story.ch2.opening.alone" },
      { who: "tidefin", line: "quips.tidefin.duel" },
    ],
    reply: "story.ch2.opening.fast",
  },
};
