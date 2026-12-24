// The small line over a stage's cards: its chapter's number, and the finale
// by its name (stage-label.ts).
import { afterAll, beforeAll, expect, it } from "vitest";
import { stageKicker } from "../../apps/client/src/story/stage-label";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/drafts/finale";
import type { StoryChapter } from "../../packages/shared/src/story/types";

// The finale waits for the chapters before it: a draft until then.
const chapters = STORY_CHAPTERS as StoryChapter[];
beforeAll(() => void chapters.push(FINALE_CHAPTER));
afterAll(() => void chapters.pop());

it("names a chapter by its number, and the finale by its name", () => {
  const [first] = chapters[0].stages;
  expect(stageKicker(first.id, false)).toBe("Story · Chapter 1 · Stage 1");
  expect(stageKicker("finale-t4", false)).toBe("Story · Finale · Stage 4");
});
