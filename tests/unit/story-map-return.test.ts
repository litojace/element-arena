import { describe, expect, it, vi } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  forgetStoryResult,
  noteStoryResult,
  SAVE_WAIT_MS,
  whenStorySaveEnds,
} from "../../apps/client/src/story/story-result-store";
import {
  clearMapOrigin,
  returnToStoryMap,
  setMapOrigin,
} from "../../apps/client/src/story/world/map-return";
import {
  freshStoryState,
  regionCards,
  returnView,
} from "../../apps/client/src/story/world/world-model";

// Leave on a stage's results goes back to the map it came from
// (story/world/map-return.ts), on its chapter (world-model.ts returnView).
describe("back to the map from a stage's results", () => {
  it("opens the map that started the stage, until the player backs out of it", () => {
    clearMapOrigin();
    expect(returnToStoryMap("c1-t2")).toBe(false);
    const reopen = vi.fn();
    setMapOrigin(reopen);
    expect(returnToStoryMap("c1-t2")).toBe(true);
    expect(reopen).toHaveBeenCalledWith("c1-t2");
    clearMapOrigin();
    expect(returnToStoryMap("c1-t2")).toBe(false);
    expect(reopen).toHaveBeenCalledTimes(1);
  });

  it("lands on the stage's chapter trail when that chapter is open", () => {
    const cards = regionCards(freshStoryState(STORY_CHAPTERS), STORY_CHAPTERS);
    expect(returnView("c1-t2", cards, STORY_CHAPTERS)).toEqual({
      tab: "map",
      region: 1,
      place: "trail",
      stop: null,
    });
  });

  it("shows the region on the world when its chapter is not open", () => {
    const none = buildStoryState(
      { stages: [], claims: [] },
      [],
      STORY_CONTENT,
      STORY_CHAPTERS,
    );
    const cards = regionCards(none, STORY_CHAPTERS);
    expect(returnView("c1-t2", cards, STORY_CHAPTERS)).toMatchObject({
      region: 1,
      place: "world",
    });
  });

  it("changes nothing for a stage not in the catalog", () => {
    const cards = regionCards(freshStoryState(STORY_CHAPTERS), STORY_CHAPTERS);
    expect(returnView("nope-1", cards, STORY_CHAPTERS)).toEqual({});
  });
});

// Leave waits for a win's save before the map reads the stars
// (story-result-store.ts whenStorySaveEnds).
describe("waiting for a win's save before the map", () => {
  const result = (status: "saving" | "saved" | "lost") => ({
    stageId: "c1-t4",
    encore: false,
    status,
    stars: status === "lost" ? 0 : 1,
    seconds: 83,
    ...(status === "saved"
      ? { recorded: { stars: 1, added: 1, encore: false, paid: [] } }
      : {}),
  });

  it("resolves once the room's result is past saving", async () => {
    forgetStoryResult();
    expect(noteStoryResult("ROOM", result("saving"))).toBe(true);
    let ended: boolean | undefined;
    void whenStorySaveEnds("ROOM").then((v) => (ended = v));
    await Promise.resolve();
    expect(ended).toBeUndefined();
    // Another room's answer doesn't end this one's wait.
    noteStoryResult("OTHER", result("saved"));
    await Promise.resolve();
    expect(ended).toBeUndefined();
    noteStoryResult("ROOM", result("saved"));
    await Promise.resolve();
    expect(ended).toBe(true);
  });

  it("doesn't wait when the result already ended (a loss)", async () => {
    forgetStoryResult();
    noteStoryResult("ROOM", result("lost"));
    await expect(whenStorySaveEnds("ROOM")).resolves.toBe(true);
  });

  it("gives up after its time without an answer", async () => {
    vi.useFakeTimers();
    try {
      forgetStoryResult();
      const wait = whenStorySaveEnds("ROOM", SAVE_WAIT_MS);
      vi.advanceTimersByTime(SAVE_WAIT_MS);
      await expect(wait).resolves.toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
