// The story's first pictures, downloaded from the Lobby before it is opened
// (story/story-ahead.ts): only for a player the story is open to, and never
// on into a match.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoryState } from "../../packages/shared/src/story/progress";

const hub = vi.hoisted(() => ({ level: 2 as number | undefined }));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  levelNow: () => hub.level,
}));
const asked = vi.hoisted(() => ({
  pictures: [] as string[],
  loadStoryScreens: vi.fn(),
}));
vi.mock("../../apps/client/src/story/load-screens", () => asked);
vi.mock("../../apps/client/src/story/world/story-entry", () => ({
  storyShown: () => true,
  storyLockedAt: (level: number) => level < 2,
}));
import {
  forgetMyStory,
  setMyStory,
} from "../../apps/client/src/story/my-story";
import {
  STORY_AHEAD_MS,
  storyAhead,
} from "../../apps/client/src/story/story-ahead";

const STATE: StoryState = {
  content: 1,
  chapters: [],
  needsUpdate: [],
  upcoming: [],
};
/** What ends the download under way. */
let arrive: () => void = () => {};
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => {
  vi.useFakeTimers();
  hub.level = 2;
  asked.pictures = [];
  asked.loadStoryScreens.mockReset().mockResolvedValue({
    firstPictures: () => ["a", "b", "c"],
    downloadPicture: (picture: string) => {
      asked.pictures.push(picture);
      return new Promise<void>((done) => (arrive = done));
    },
  });
});
afterEach(() => {
  storyAhead(false);
  forgetMyStory();
  vi.useRealTimers();
});

describe("the story's pictures, from the Lobby", () => {
  it("come one at a time, once the Lobby has had its own", async () => {
    storyAhead(true);
    setMyStory(STATE);
    await wait(STORY_AHEAD_MS - 1);
    expect(asked.loadStoryScreens).not.toHaveBeenCalled();
    await wait(1);
    expect(asked.pictures).toEqual(["a"]);
    arrive();
    await wait(0);
    expect(asked.pictures).toEqual(["a", "b"]);
  });

  it("stop where a match starts, and go on after it", async () => {
    setMyStory(STATE);
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    storyAhead(false);
    arrive();
    await wait(STORY_AHEAD_MS);
    expect(asked.pictures).toEqual(["a"]);
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    expect(asked.pictures).toEqual(["a", "a"]);
  });

  it("wait for the level the story opens at, and for the server", async () => {
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    for (const level of [undefined, 1]) {
      hub.level = level;
      setMyStory(STATE);
      await wait(STORY_AHEAD_MS);
    }
    expect(asked.loadStoryScreens).not.toHaveBeenCalled();
  });
});
