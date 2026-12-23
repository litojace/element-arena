/**
 * The finale's own openings (openings.ts), for a player who skipped its
 * comics (docs/story/finale.md on claude/story-design, "Every stage stands
 * without its comic"). They join STAGE_OPENINGS with the finale's chapter
 * (packages/shared/src/story/drafts/finale.ts).
 */
import type { StoryStageId } from "../../../../../packages/shared/src/story/types";
import type { StageOpening } from "./openings";

export const FINALE_OPENINGS: Readonly<
  Partial<Record<StoryStageId, StageOpening>>
> = {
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
