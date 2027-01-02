// The story's first pictures, downloaded from the Lobby before it is opened
// (story/story-ahead.ts): only for a player the story is open to, and never
// on into a match.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ahead, AHEAD_AT_ONCE } from "../../apps/client/src/art/ahead-line";
import type { StoryState } from "../../packages/shared/src/story/progress";

const hub = vi.hoisted(() => ({
  level: 2 as number | undefined,
  filmDue: false,
  saves: false,
}));
vi.mock("../../apps/client/src/story/intro/my-moment", () => ({
  premiereDue: () => (hub.filmDue ? {} : undefined),
}));
vi.mock("../../apps/client/src/net/save-data", () => ({
  savesData: () => hub.saves,
}));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  levelNow: () => hub.level,
}));
const asked = vi.hoisted(() => ({
  pictures: [] as string[],
  loadStoryScreens: vi.fn(),
}));
vi.mock("../../apps/client/src/story/load-screens", () => asked);
vi.mock("../../apps/client/src/story/premiere/premiere", () => ({
  premierePictures: () => ["film"],
}));
vi.mock("../../apps/client/src/story/world/story-entry", () => ({
  storyShown: () => true,
  storyLockedAt: (level: number) => level < 2,
}));
import {
  forgetMyStory,
  setMyStory,
} from "../../apps/client/src/story/my-story";
import {
  onStoryAtHand,
  STORY_AHEAD_MS,
  storyAhead,
  storyAtHand,
  TOO_LONG_MS,
} from "../../apps/client/src/story/story-ahead";

const STATE: StoryState = {
  content: 1,
  chapters: [],
  needsUpdate: [],
  upcoming: [],
};
/** What ends the downloads under way, first asked first. */
let ends: (() => void)[] = [];
/** All of them come. */
const arrive = () => ends.splice(0).forEach((end) => end());
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("document", { querySelector: () => null });
  Object.assign(hub, {
    level: 2,
    filmDue: false,
    saves: false,
  });
  asked.pictures = [];
  asked.loadStoryScreens.mockReset().mockResolvedValue({
    firstPictures: () => ["a", "b", "c"],
    downloadPicture: (picture: string) => {
      asked.pictures.push(picture);
      return new Promise<void>((done) => void ends.push(done));
    },
  });
});
afterEach(async () => {
  storyAhead(false);
  // (What is under way ends, or the next test's line isn't free.)
  arrive();
  await wait(1_000);
  forgetMyStory();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("the story's pictures, from the Lobby", () => {
  it("come once the Lobby has had its own, in the line", async () => {
    storyAhead(true);
    setMyStory(STATE);
    await wait(STORY_AHEAD_MS - 1);
    expect(asked.loadStoryScreens).not.toHaveBeenCalled();
    await wait(1);
    expect(asked.pictures).toEqual(["a", "b", "c"]);
  });

  it("stop where a match starts, and go on after it", async () => {
    // (The line is full: theirs wait their turn in it.)
    const others = Array.from({ length: AHEAD_AT_ONCE }, () =>
      Promise.withResolvers<void>(),
    );
    for (const { promise } of others) void ahead("dens", () => promise);
    setMyStory(STATE);
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    storyAhead(false);
    for (const { resolve } of others) resolve();
    await wait(STORY_AHEAD_MS);
    expect(asked.pictures).toEqual([]);
    expect(storyAtHand()).toBe(false);
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    expect(asked.pictures).toEqual(["a", "b", "c"]);
  });

  it("wait for the level before the story's, and for the server", async () => {
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    for (const level of [undefined, 0]) {
      hub.level = level;
      setMyStory(STATE);
      await wait(STORY_AHEAD_MS);
    }
    expect(asked.loadStoryScreens).not.toHaveBeenCalled();
  });

  it("come before the first win that opens the story", async () => {
    hub.level = 1;
    storyAhead(true);
    setMyStory(STATE);
    await wait(STORY_AHEAD_MS);
    expect(asked.pictures).toEqual(["a", "b", "c"]);
  });

  it("at once when its film waits for them; told when the last has come", async () => {
    hub.filmDue = true;
    let told = 0;
    onStoryAtHand(() => told++);
    storyAhead(true);
    setMyStory(STATE);
    await wait(0);
    expect(storyAtHand()).toBe(false);
    expect(asked.pictures).toEqual(["a", "b", "c", "film"]);
    ends.pop()!();
    await wait(0);
    expect([storyAtHand(), told]).toEqual([false, 0]);
    arrive();
    await wait(0);
    expect([storyAtHand(), told]).toEqual([true, 1]);
    // Another account: its own.
    forgetMyStory();
    expect(storyAtHand()).toBe(false);
  });

  it("are waited for no longer than so long, nor by who saves data", async () => {
    hub.saves = true;
    expect(storyAtHand()).toBe(true);
    hub.saves = false;
    hub.filmDue = true;
    storyAhead(true);
    setMyStory(STATE);
    await wait(TOO_LONG_MS);
    expect(storyAtHand()).toBe(false);
    await wait(1);
    expect(storyAtHand()).toBe(true);
  });
});
