// What wins a Keeper's stage (apps/client/src/story/stage-win.ts): its
// briefing's goal, where its story phase ends the fight another way.
import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { raidBriefingGuide } from "../../apps/client/src/raid-briefing";
import { stageWin } from "../../apps/client/src/story/stage-win";

const PREFIX = "story.win.";
const keepers = STORY_CHAPTERS.flatMap((c) =>
  c.stages.filter((s) => s.kind === "keeper").map((s) => s.id),
);

describe("what wins a Keeper's stage", () => {
  it("is said for every Keeper of the catalog, in every language", () => {
    for (const [lang, lines] of Object.entries(MESSAGES))
      expect(
        Object.keys(lines)
          .filter((k) => k.startsWith(PREFIX))
          .map((k) => k.slice(PREFIX.length)),
        lang,
      ).toEqual(keepers);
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
