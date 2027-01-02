// The dev opener hands the game's audio to the comic: without it the comic
// plays silent and the Lobby's song keeps going under it (18 Dec).
import { describe, expect, it, vi } from "vitest";
// (Up here, not in the test: it brings every comic there is, and reading them
// all is no part of the test's own time.)
import { openStoryComic } from "../../apps/client/src/story/story-dev";

const openComic = vi.hoisted(() => vi.fn(async () => ({ picked: [] })));
vi.mock("../../apps/client/src/story/comic/comic-screen", () => ({
  openComic,
}));
vi.mock("../../apps/client/src/app/app-state", () => ({
  selected: "terradon",
}));
vi.mock("../../apps/client/src/fighter-selection", () => ({
  wornSkin: () => null,
}));

describe("story-dev", () => {
  it("passes the game's audio to the comic it opens", async () => {
    const audio = {
      unlock() {},
      sfx() {},
      holdMusic() {},
      prepareSounds: async () => {},
      releaseSounds() {},
      beds: { play() {}, level() {} },
    };
    await openStoryComic("ch1.opening", audio);
    expect(openComic).toHaveBeenCalledTimes(1);
    expect(openComic.mock.calls[0]?.[2]).toBe(audio);
  });
});
