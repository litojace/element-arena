// Why each fight happens (apps/client/src/story/stage-why.ts): one line a
// stage, on its map card and in its room's briefing.
import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/drafts/finale";
import { STORY_ESCORT_NAMES } from "../../packages/shared/src/story/names";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { stageWhy } from "../../apps/client/src/story/stage-why";
import { storyWordIds } from "../helpers/story-words";

const PREFIX = "story.why.";
// The finale's lines are written; its chapter is still a draft.
const stages = [...STORY_CHAPTERS, FINALE_CHAPTER].flatMap((c) =>
  c.stages.map((s) => s.id),
);

describe("why a stage's fight happens", () => {
  it("is said for every stage, in a line of at most 80 characters", () => {
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      const said = Object.entries(lines).filter(([k]) => k.startsWith(PREFIX));
      const { inGame, early } = storyWordIds(lines, PREFIX);
      const finale = early.filter((id) => id.startsWith("finale-"));
      expect([...inGame, ...finale].sort(), lang).toEqual([...stages].sort());
      for (const [key, line] of said)
        expect(line.length, `${lang} ${key}`).toBeLessThanOrEqual(80);
    }
  });

  it("is drawn as plain words, and not at all where a stage has none", () => {
    expect(stageWhy("c1-t1")).toBe(
      '<p class="story-why">Wombolder is saying hi. This is how it says hi.</p>',
    );
    // A row still being written, and a room outside the story.
    expect(stageWhy("c9-t1")).toBe("");
    expect(stageWhy(undefined)).toBe("");
  });
});

describe("the finale's little one", () => {
  it("has no name in a fight until the comic gives it one", () => {
    expect(STORY_ESCORT_NAMES.fawnfare).toBe("?");
    for (const [lang, lines] of Object.entries(MESSAGES))
      expect(lines["story.goal.escortAbove.fawnfare"], lang).not.toMatch(
        /fawnfare/i,
      );
  });
});
