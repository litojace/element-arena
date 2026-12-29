/**
 * A stage's own opening: a few of its comic's lines, said in the room
 * before the clock starts, for a player who skipped that comic or comes
 * back to the stage (docs/story/finale.md on claude/story-design, "Every
 * stage stands without its comic"). The words are the comic's own keys, so
 * no language gets a second script.
 *
 * A twin line is said after them (before the last, where you answer that
 * one), or alone: to a player who walks in as the very champion they meet
 * there.
 *
 * A chapter adds a row to each here; when it is said is opening-heard.ts,
 * and how it looks opening-strip.ts.
 */
import type { CharacterId } from "@arena/shared";
import type { StoryStageId } from "../../../../../packages/shared/src/story/types";
import type { MessageKey } from "../../i18n";

export interface OpeningLine {
  who: CharacterId;
  line: MessageKey;
}

/** What is said before a stage, a line at a time. */
export interface OpeningScript {
  lines: readonly [OpeningLine, ...OpeningLine[]];
  /** What the player answers after the last line: their one choice. */
  reply?: MessageKey;
}

export interface StageOpening extends OpeningScript {
  /** The comic it stands in for: whoever just read it goes straight in. */
  standsFor: string;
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
  "c3-t1": {
    standsFor: "ch3.opening",
    lines: [
      { who: "duskveil", line: "story.ch3.opening.notAww" },
      { who: "duskveil", line: "story.ch3.opening.tussle" },
    ],
  },
  "finale-t1": {
    standsFor: "c8.opening",
    lines: [{ who: "cindrake", line: "story.finale.sneaking" }],
  },
  "finale-t2": {
    standsFor: "c8.tunnel",
    lines: [
      { who: "cindrake", line: "story.finale.whoAreThey" },
      { who: "auralynx", line: "story.finale.oldOnes" },
    ],
  },
  "finale-t3": {
    standsFor: "c8.reveal",
    lines: [
      { who: "pyranda", line: "story.finale.aBaby" },
      { who: "cindrake", line: "story.finale.broughtEverybody" },
    ],
    reply: "story.finale.iWasWrong",
  },
  "finale-t4": {
    standsFor: "c8.seed",
    lines: [
      { who: "voltkit", line: "story.finale.and" },
      { who: "auralynx", line: "story.finale.oneNoteShort" },
    ],
  },
  "finale-t5": {
    standsFor: "c8.shy",
    // Wombolder's line is only said here: in the comic a silence says it.
    lines: [{ who: "wombolder", line: "story.finale.yourTurn" }],
    reply: "story.ch1.opening.newOnes",
  },
};

const SHADOPUS_TWICE: OpeningLine = {
  who: "shadopus",
  line: "story.ch3.twin.shadopus",
};

/** What a champion says to itself, by the stage it meets itself in. */
export const TWIN_LINES: Readonly<Partial<Record<StoryStageId, OpeningLine>>> =
  {
    "c2-t1": { who: "tidefin", line: "story.ch2.twin.tidefin" },
    "c2-t4": { who: "glacelle", line: "story.ch2.twin.glacelle" },
    "c3-t1": { who: "duskveil", line: "story.ch3.twin.duskveil" },
    "c3-t4": SHADOPUS_TWICE,
    "c3-s2": SHADOPUS_TWICE,
  };
