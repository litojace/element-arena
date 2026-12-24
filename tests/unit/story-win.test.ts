// What wins a stage whose room would say another goal
// (apps/client/src/story/stage-win.ts): a Keeper's, whose story phase ends
// the fight another way, and a floor game's with no Echo to beat.
import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { raidBriefingGuide } from "../../apps/client/src/raid-briefing";
import { stageWin } from "../../apps/client/src/story/stage-win";
import { storyWordIds } from "../helpers/story-words";

const PREFIX = "story.win.";
/** The stages its room's own goal would send wrong, in the story's order. */
const OTHERWISE: readonly StoryStage["kind"][] = [
  "keeper",
  "medley",
  "first-tussle",
];
const otherwise = STORY_CHAPTERS.flatMap((c) =>
  c.stages.filter((s) => OTHERWISE.includes(s.kind)).map((s) => s.id),
);

describe("what wins a stage its room's goal doesn't fit", () => {
  it("is said for every one of the catalog, in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      expect(storyWordIds(lines, PREFIX).inGame, lang).toEqual(otherwise);
  });

  it("takes the raid's goal's place in a story room, and there alone", () => {
    const goal = (stage?: string) =>
      raidBriefingGuide("grumblecrag", "wombolder", false, stageWin(stage));
    expect(goal("c1-t8")).toContain("step into its circle.");
    expect(goal("c1-t8")).not.toContain("exposed core.</p></section>");
    expect(goal()).toContain("exposed core.</p></section>");
    expect(stageWin("c1-t1")).toBe("");
  });
});
