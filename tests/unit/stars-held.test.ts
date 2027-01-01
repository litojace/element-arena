import { afterEach, expect, it } from "vitest";
import type { StoryState } from "../../packages/shared/src/story/progress";
import {
  forgetMyStory,
  setMyStory,
} from "../../apps/client/src/story/my-story";
import {
  forgetStoryResult,
  noteStoryResult,
} from "../../apps/client/src/story/story-result-store";
import { starsHeld } from "../../apps/client/src/story/stars-held";

afterEach(() => {
  forgetMyStory();
  forgetStoryResult();
});

const RESULT = {
  stageId: "c1-t3",
  encore: false,
  status: "saved",
  stars: 0b101,
  seconds: 40,
  recorded: { stars: 0b101, added: 0b100, encore: false, paid: [] },
};

it("holds no star of a stage nothing is known of", () => {
  expect(starsHeld("c1-t3")).toBe(0);
});

it("holds the state's stars, and those a win has saved since", () => {
  setMyStory({
    chapters: [
      { id: "c1", stages: [{ id: "c1-t3", open: true, stars: 0b001 }] },
    ],
  } as unknown as StoryState);
  expect(starsHeld("c1-t3")).toBe(0b001);
  noteStoryResult("ROOM", RESULT);
  expect(starsHeld("c1-t3")).toBe(0b101);
  expect(starsHeld("c1-t4")).toBe(0);
});
