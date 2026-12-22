import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
  type StoryProgress,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { storyStateSchema } from "../../packages/shared/src/story/state-schema";
import {
  allStars,
  freshStoryState,
  nextStop,
  regionCards,
  stopId,
  trailStops,
} from "../../apps/client/src/story/world/world-model";
import { WORLD_REGIONS } from "../../apps/client/src/story/world/world-regions";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";

// The world map's state (apps/client/src/story/world/world-model.ts): a
// chapter's trail in the order it is played, where Continue goes, and what
// each region says, all from the catalog and the state the server sends.
const chapter = STORY_CHAPTERS[0];
const RELEASED = [{ chapter: chapter.id, released: true }];
const stateOf = (progress: StoryProgress) =>
  buildStoryState(progress, RELEASED, STORY_CONTENT, STORY_CHAPTERS);
const won = (id: string, stars = 1) => ({
  id,
  stars,
  bestSeconds: 60,
  clears: 1,
  encore: false,
});

describe("a chapter's trail", () => {
  it("is its comic, then each main stage with its side stages after it", () => {
    const stops = trailStops(chapter, stateOf(NO_STORY_PROGRESS).chapters[0]);
    const main = chapter.stages.filter((s) => s.trail === "main");
    // The comic first, then every stage once.
    expect(stops[0]).toMatchObject({
      kind: "comic",
      place: { before: main[0].id },
    });
    expect(stops.filter((s) => s.kind === "stage")).toHaveLength(
      chapter.stages.length,
    );
    // Each side stage right after the main stage it follows.
    for (const side of chapter.stages.filter((s) => s.trail === "side")) {
      const at = stops.findIndex((s) => stopId(s) === side.id);
      const before = stops
        .slice(0, at)
        .filter((s) => s.kind === "stage" && s.stage.trail === "main")
        .at(-1);
      expect(before && stopId(before)).toBe(side.follows);
    }
    // Main stages keep the catalog's order and are numbered 1…n.
    const mains = stops.filter(
      (s) => s.kind === "stage" && s.stage.trail === "main",
    );
    expect(mains.map(stopId)).toEqual(main.map((s) => s.id));
    expect(mains.map((s) => (s.kind === "stage" ? s.n : 0))).toEqual(
      main.map((_, i) => i + 1),
    );
  });

  it("lists only the stages the app was sent", () => {
    const state = stateOf(NO_STORY_PROGRESS).chapters[0];
    const first = state.stages[0];
    const cut = { ...state, stages: [first] };
    expect(
      trailStops(chapter, cut)
        .filter((s) => s.kind === "stage")
        .map(stopId),
    ).toEqual([first.id]);
  });
});

describe("Continue", () => {
  const main = chapter.stages.filter((s) => s.trail === "main");
  const next = (progress: StoryProgress) => {
    const stops = trailStops(chapter, stateOf(progress).chapters[0]);
    const stop = nextStop(stops);
    return stop && stopId(stop);
  };

  it("starts a new player on the comic before the first stage", () => {
    expect(next(NO_STORY_PROGRESS)).toBe("ch1.opening");
  });
  it("goes on to the first main stage not won, past the comic", () => {
    expect(next({ stages: [won(main[0].id)], claims: [] })).toBe(main[1].id);
    expect(
      next({ stages: [won(main[0].id), won(main[1].id)], claims: [] }),
    ).toBe(main[2].id);
  });
  it("turns to the side stages once the main trail is won, then is done", () => {
    const allMain = main.map((s) => won(s.id));
    const side = chapter.stages.filter((s) => s.trail === "side");
    expect(next({ stages: allMain, claims: [] })).toBe(side[0].id);
    expect(
      next({
        stages: [...allMain, ...side.map((s) => won(s.id))],
        claims: [],
      }),
    ).toBeNull();
  });
});

describe("the regions", () => {
  it("are the seven Keepers in the story's order, and the finale's ?", () => {
    expect(WORLD_REGIONS.map((r) => r.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(WORLD_REGIONS.slice(0, 7).map((r) => r.keeper)).toEqual(
      RAID_BOSS_ORDER,
    );
    expect(WORLD_REGIONS[7].keeper).toBeNull();
    // Each chapter in the catalog sits in the region of its Keeper.
    for (const c of STORY_CHAPTERS)
      expect(WORLD_REGIONS.find((r) => r.order === c.order)?.keeper).toBe(
        c.keeper,
      );
  });

  it("say open, out soon (with the day), or update, from the server's state", () => {
    const state = {
      ...stateOf({ stages: [won("c1-t1", 7)], claims: [] }),
      needsUpdate: [{ order: 2 }],
      upcoming: [{ order: 3, date: "2027-01-08" }],
    };
    const cards = regionCards(state, STORY_CHAPTERS);
    expect(cards.map((c) => c.status.kind)).toEqual([
      "open",
      "update",
      "soon",
      "soon",
      "soon",
      "soon",
      "soon",
      "soon",
    ]);
    expect(cards[2].status).toEqual({ kind: "soon", date: "2027-01-08" });
    expect(cards[0]).toMatchObject({
      stars: 3,
      most: chapter.stages.length * 3,
    });
    expect(allStars(cards)).toEqual({
      stars: 3,
      most: chapter.stages.length * 3,
    });
  });

  it("show chapter 1 locked as not out when the server released nothing", () => {
    const state = buildStoryState(
      NO_STORY_PROGRESS,
      [],
      STORY_CONTENT,
      STORY_CHAPTERS,
    );
    expect(regionCards(state, STORY_CHAPTERS)[0].status.kind).toBe("soon");
  });

  it("start a player whose stars couldn't be loaded on chapter 1's first stage", () => {
    const fresh = freshStoryState(STORY_CHAPTERS);
    expect(fresh.chapters.map((c) => c.id)).toEqual([chapter.id]);
    expect(
      fresh.chapters[0].stages.filter((s) => s.open).map((s) => s.id),
    ).toEqual([chapter.stages[0].id]);
  });
});

describe("the state the server sends", () => {
  it("passes the client's schema as buildStoryState writes it", () => {
    const state = stateOf({
      stages: [won("c1-t1", 7), won("c1-t2", 3)],
      claims: ["stage:c1-t1", "chest:c1:10"],
    });
    expect(storyStateSchema.parse(state)).toEqual(state);
    expect(
      storyStateSchema.parse({
        ...state,
        upcoming: [{ order: 2, date: null }],
      }),
    ).toBeTruthy();
  });
  it("is refused when it isn't one", () => {
    expect(storyStateSchema.safeParse({ chapters: "no" }).success).toBe(false);
    expect(
      storyStateSchema.safeParse({
        ...stateOf(NO_STORY_PROGRESS),
        content: -1,
      }).success,
    ).toBe(false);
  });
});
