// The dev opener hands the game's audio to the comic: without it the comic
// plays silent and the Lobby's song keeps going under it (18 Dec).
import { describe, expect, it, vi } from "vitest";

const openComic = vi.fn(async () => ({ picked: [] }));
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
    const { openStoryComic } =
      await import("../../apps/client/src/story/story-dev");
    const audio = {
      unlock() {},
      sfx() {},
      holdMusic() {},
      prepareSounds: async () => {},
      releaseSounds() {},
      beds: { play() {}, level() {} },
      prepare() {},
      cueSong: () => true,
      endSong() {},
    };
    await openStoryComic("ch1.opening", audio);
    expect(openComic).toHaveBeenCalledTimes(1);
    expect(openComic.mock.calls[0]?.[2]).toBe(audio);
  });
});
