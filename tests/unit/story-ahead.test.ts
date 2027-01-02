// The story's first pictures, downloaded from the Lobby before it is opened
// (story/story-ahead.ts): only for a player the story is open to, and never
// on into a match.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoryState } from "../../packages/shared/src/story/progress";

const hub = vi.hoisted(() => ({
  level: 2 as number | undefined,
  filmDue: false,
  saves: false,
  elsewhere: false,
}));
vi.mock("../../apps/client/src/story/intro/my-moment", () => ({
  premiereDue: () => (hub.filmDue ? {} : undefined),
}));
vi.mock("../../apps/client/src/net/save-data", () => ({
  savesData: () => hub.saves,
}));
vi.mock("../../apps/client/src/lobby/hub", () => ({
  levelNow: () => hub.level,
  screenInFront: () => hub.elsewhere,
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
import {
  filmOutOfTheWay,
  storyOutOfTheWay,
} from "../../apps/client/src/story/story-in-front";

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
  vi.stubGlobal("document", { querySelector: () => null });
  Object.assign(hub, {
    level: 2,
    filmDue: false,
    saves: false,
    elsewhere: false,
  });
  asked.pictures = [];
  asked.loadStoryScreens.mockReset().mockResolvedValue({
    firstPictures: () => ["a", "b", "c"],
    downloadPicture: (picture: string) => {
      asked.pictures.push(picture);
      return new Promise<void>((done) => (arrive = done));
    },
  });
});
afterEach(async () => {
  storyAhead(false);
  // (What is under way ends, or the next test's line isn't free.)
  hub.elsewhere = false;
  arrive();
  await wait(1_000);
  forgetMyStory();
  vi.unstubAllGlobals();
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
    expect(asked.pictures).toEqual(["a"]);
  });

  it("at once when its film waits for them; told when the last has come", async () => {
    hub.filmDue = true;
    let told = 0;
    onStoryAtHand(() => told++);
    storyAhead(true);
    setMyStory(STATE);
    await wait(0);
    expect(storyAtHand()).toBe(false);
    for (const _ of ["a", "b", "c"]) {
      arrive();
      await wait(0);
    }
    expect([storyAtHand(), told]).toEqual([false, 0]);
    expect(asked.pictures).toEqual(["a", "b", "c", "film"]);
    arrive();
    await wait(0);
    expect([storyAtHand(), told]).toEqual([true, 1]);
    // Another account: its own.
    forgetMyStory();
    expect(storyAtHand()).toBe(false);
  });

  it("leave the line to a screen the player opened", async () => {
    hub.filmDue = true;
    storyAhead(true);
    setMyStory(STATE);
    await wait(0);
    hub.elsewhere = true;
    arrive();
    await wait(30_000);
    expect(asked.pictures).toEqual(["a"]);
    hub.elsewhere = false;
    await wait(1_000);
    expect(asked.pictures).toEqual(["a", "b"]);
  });

  /** A download of something (the Plaza), locked to the player or not. */
  const another = (locked = true) => {
    const begun = vi.fn();
    void filmOutOfTheWay(() => locked).then(begun);
    return begun;
  };
  it("hold up nothing the player can open: a duel, the raids", async () => {
    hub.filmDue = true;
    setMyStory(STATE);
    storyAhead(true);
    const open = another(false),
      duel = vi.fn();
    void storyOutOfTheWay().then(duel);
    await wait(0);
    expect(asked.pictures).toEqual(["a"]);
    expect(open).toHaveBeenCalledOnce();
    expect(duel).toHaveBeenCalledOnce();
  });
  it("come before what is locked while the film waits for them", async () => {
    hub.filmDue = true;
    setMyStory(STATE);
    storyAhead(true);
    const begun = another();
    await wait(60_000);
    expect(begun).not.toHaveBeenCalled();
    for (const _ of ["a", "b", "c", "film"]) {
      arrive();
      await wait(0);
    }
    await wait(1_000);
    expect(begun).toHaveBeenCalledOnce();
  });
  it("but not once the player is off to a match, nor for ever", async () => {
    hub.filmDue = true;
    setMyStory(STATE);
    storyAhead(true);
    const match = another();
    storyAhead(false);
    arrive();
    await wait(1_000);
    expect(match).toHaveBeenCalledOnce();
    storyAhead(true);
    const late = another();
    await wait(TOO_LONG_MS - 1_000);
    expect(late).not.toHaveBeenCalled();
    await wait(2_000);
    expect(late).toHaveBeenCalledOnce();
  });
  it("and leave it to the others when no film waits", async () => {
    setMyStory(STATE);
    storyAhead(true);
    await wait(STORY_AHEAD_MS);
    const begun = another();
    await wait(0);
    expect(asked.pictures).toEqual(["a"]);
    expect(begun).toHaveBeenCalledOnce();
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
