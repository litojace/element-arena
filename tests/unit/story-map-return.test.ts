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
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  freshStoryState,
  nextStop,
  regionCards,
  restingStop,
  returnView,
  stopId,
  trailStops,
} from "../../apps/client/src/story/world/world-model";

/** A chapter's stages as its trail walks them: each side stage after the one it follows. */
const trailOrder = ({ stages }: (typeof STORY_CHAPTERS)[number]) =>
  stages
    .filter((s) => s.trail === "main")
    .flatMap((m) => [m, ...stages.filter((s) => s.follows === m.id)]);

// The way back from a stage's results goes back to the map it came from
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

// Where Continue lands at the ends of the story, for every chapter in the
// catalog (one that joins it is checked from that day, the finale too).
describe.each(STORY_CHAPTERS.map((chapter) => ({ id: chapter.id, chapter })))(
  "after a win at the end of $id",
  ({ chapter }) => {
    /** The story with these stages won, every star and Encore, all chapters out. */
    const stateWith = (won: readonly string[]) =>
      buildStoryState(
        {
          stages: won.map((id) => ({
            id,
            stars: 7,
            bestSeconds: 60,
            clears: 1,
            encore: true,
          })),
          claims: won.map((id) => `stage:${id}`),
        },
        STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
        STORY_CONTENT,
        STORY_CHAPTERS,
      );
    const mains = STORY_CHAPTERS.flatMap((c) =>
      c.stages.filter((s) => s.trail === "main").map((s) => s.id),
    );
    const everything = STORY_CHAPTERS.flatMap((c) => c.stages.map((s) => s.id));
    const afterKeeper = `after ${chapter.finale}`;
    const COMIC_IDS = COMICS.map((c) => c.id);
    /** The map after `stage`'s results: how it opens, and the stop picked. */
    const lands = (
      stage: string,
      won: readonly string[],
      read: readonly string[] = COMIC_IDS,
    ) => {
      const state = stateWith(won);
      const view = returnView(
        stage,
        regionCards(state, STORY_CHAPTERS),
        STORY_CHAPTERS,
      );
      const stops = trailStops(
        chapter,
        state.chapters.find((c) => c.id === chapter.id)!,
        new Set(read),
      );
      const next = nextStop(stops);
      return {
        view,
        next: next && stopId(next),
        picked: stopId(restingStop(stops)),
        last: stopId(stops[stops.length - 1]!),
      };
    };
    const onItsTrail = {
      tab: "map",
      region: chapter.order,
      place: "trail",
      stop: null,
    };

    it("opens the chapter's own trail on the comic told after its Keeper", () => {
      const told = COMICS.filter(
        (c) => "after" in c.place && c.place.after === chapter.finale,
      ).map((c) => c.id);
      const { view, picked } = lands(
        chapter.finale,
        mains,
        COMIC_IDS.filter((id) => !told.includes(id)),
      );
      expect(view, afterKeeper).toEqual(onItsTrail);
      if (told.length) expect(picked, afterKeeper).toBe(told[0]);
    });

    it("with that comic read, picks the first side stage left, else its end", () => {
      const { view, picked, last } = lands(chapter.finale, mains);
      const side = trailOrder(chapter).find((s) => s.trail === "side");
      expect(view, afterKeeper).toEqual(onItsTrail);
      expect(picked, afterKeeper).toBe(side?.id ?? last);
    });

    it("after an Encore with nothing left to play, stays on that chapter's trail", () => {
      for (const { id } of chapter.stages) {
        const { view, next, picked, last } = lands(id, everything);
        expect(view, id).toEqual(onItsTrail);
        expect(next, id).toBeNull();
        expect(picked, id).toBe(last);
      }
    });
  },
);

// The results wait for a win's save before the map reads the stars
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
