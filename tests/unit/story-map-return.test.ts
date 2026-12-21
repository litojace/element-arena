import { describe, expect, it, vi } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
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
