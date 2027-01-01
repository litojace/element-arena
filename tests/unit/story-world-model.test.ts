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
  restingStop,
  startsStory,
  stopId,
  toldLate,
  trailStops,
  viewAfterComic,
} from "../../apps/client/src/story/world/world-model";
import { WORLD_REGIONS } from "../../apps/client/src/story/world/world-regions";
import { worldMarkup } from "../../apps/client/src/story/world/world-map-view";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { t } from "../../apps/client/src/i18n";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";

// The world map's state (apps/client/src/story/world/world-model.ts): a
// chapter's trail in the order it is played, where Continue goes, and what
// each region says, all from the catalog and the state the server sends.
const chapter = STORY_CHAPTERS[0];
const RELEASED = [{ chapter: chapter.id, released: true }];
const stateOf = (progress: StoryProgress) =>
  buildStoryState(progress, RELEASED, STORY_CONTENT, STORY_CHAPTERS);
const NONE_READ: ReadonlySet<string> = new Set();
const won = (id: string, stars = 1) => ({
  id,
  stars,
  bestSeconds: 60,
  clears: 1,
  encore: false,
});

describe("a chapter's trail", () => {
  it("is its comic, then each main stage with its side stages after it", () => {
    const stops = trailStops(
      chapter,
      stateOf(NO_STORY_PROGRESS).chapters[0],
      NONE_READ,
    );
    const main = chapter.stages.filter((s) => s.trail === "main");
    // The comic first, then every stage once.
    expect(stops[0]).toEqual({
      kind: "comic",
      id: "ch1.opening",
      open: true,
      read: false,
      by: { trail: "main", when: "before", won: false },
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
      trailStops(chapter, cut, NONE_READ)
        .filter((s) => s.kind === "stage")
        .map(stopId),
    ).toEqual([first.id]);
  });
});

describe("Continue", () => {
  const main = chapter.stages.filter((s) => s.trail === "main");
  const next = (
    progress: StoryProgress,
    read: ReadonlySet<string> = NONE_READ,
    comics?: Parameters<typeof trailStops>[3],
  ) => {
    const stops = trailStops(
      chapter,
      stateOf(progress).chapters[0],
      read,
      comics,
    );
    const stop = nextStop(stops);
    return stop && stopId(stop);
  };

  it("starts a new player on the comic before the first stage", () => {
    expect(next(NO_STORY_PROGRESS)).toBe("ch1.opening");
  });
  it("goes on to the stage once its comic is read, won or not yet", () => {
    expect(next(NO_STORY_PROGRESS, new Set(["ch1.opening"]))).toBe(main[0].id);
  });
  it("plays a comic placed after a stage once it is won, till it is read", () => {
    const keeper = main.at(-1)!.id;
    const side = chapter.stages.find((s) => s.trail === "side")!;
    const comics = [
      { id: "mid", place: { after: side.follows! } },
      { id: "end", place: { after: keeper } },
      { id: "cliff", place: { after: keeper } },
    ];
    // Listed right after its stage, before the side stage it opens; two at
    // one place in the order given.
    const ids = trailStops(
      chapter,
      stateOf(NO_STORY_PROGRESS).chapters[0],
      NONE_READ,
      comics,
    ).map(stopId);
    const at = ids.indexOf("mid");
    expect(ids.slice(at - 1, at + 2)).toEqual([side.follows, "mid", side.id]);
    expect(ids.slice(-3)).toEqual([keeper, "end", "cliff"]);

    const upTo = (id: string) => ({
      stages: main
        .slice(0, main.findIndex((s) => s.id === id) + 1)
        .map((s) => won(s.id)),
      claims: [],
    });
    const followed = main.findIndex((s) => s.id === side.follows);
    // Its stage not won yet: that stage, not the comic.
    expect(next(upTo(main[followed - 1].id), NONE_READ, comics)).toBe(
      side.follows,
    );
    expect(next(upTo(side.follows!), NONE_READ, comics)).toBe("mid");
    expect(next(upTo(side.follows!), new Set(["mid"]), comics)).toBe(
      main[followed + 1].id,
    );
    // After the Keeper: both, then on to the side stages. "mid" was never
    // read here, but the player is past it.
    expect(next(upTo(keeper), NONE_READ, comics)).toBe("end");
    expect(next(upTo(keeper), new Set(["end"]), comics)).toBe("cliff");
    expect(next(upTo(keeper), new Set(["end", "cliff"]), comics)).toBe(side.id);
  });
  it("tells a side stage's comics on the way to it and right after it, never on the main trail", () => {
    // 22 Dec: "The Other Me" came between the coach and the canyon, before
    // the player had chosen its side stage.
    const side = chapter.stages.find((s) => s.trail === "side")!;
    const comics = [
      { id: "to-side", place: { before: side.id } },
      { id: "side-won", place: { after: side.id } },
    ];
    const upTo = (n: number, ...more: string[]) => ({
      stages: [...main.slice(0, n).map((s) => s.id), ...more].map((id) =>
        won(id),
      ),
      claims: [],
    });
    const past = main.findIndex((s) => s.id === side.follows) + 1;
    // Its side stage is open, but the next main stage comes first.
    expect(next(upTo(past), NONE_READ, comics)).toBe(main[past].id);
    // Won in the middle of the main trail, or late: told at once, once.
    for (const n of [past, main.length]) {
      expect(next(upTo(n, side.id), NONE_READ, comics)).toBe("side-won");
      expect(next(upTo(n, side.id), new Set(["side-won"]), comics)).toBe(
        n === past ? main[past].id : null,
      );
    }
    // The main trail done: its comic, then the stage.
    expect(next(upTo(main.length), NONE_READ, comics)).toBe("to-side");
    expect(next(upTo(main.length), new Set(["to-side"]), comics)).toBe(side.id);
  });
  /** A chapter whose one comic is its opening. */
  const OPENING = [{ id: "ch1.opening", place: { before: main[0].id } }];
  const nextStage = (progress: StoryProgress) =>
    next(progress, NONE_READ, OPENING);
  it("goes on to the first main stage not won, past the comic", () => {
    expect(nextStage({ stages: [won(main[0].id)], claims: [] })).toBe(
      main[1].id,
    );
    expect(
      nextStage({ stages: [won(main[0].id), won(main[1].id)], claims: [] }),
    ).toBe(main[2].id);
  });
  it("tells chapter 1 in order: each comic at its place, then the next stage", () => {
    const read = new Set<string>();
    const stages: ReturnType<typeof won>[] = [];
    const told: string[] = [];
    for (;;) {
      const id = next({ stages, claims: [] }, read);
      if (!id) break;
      told.push(id);
      if (id.startsWith("ch1.")) read.add(id);
      else stages.push(won(id));
      expect(told.length, `stuck at ${id}`).toBeLessThan(40);
    }
    expect(told).toEqual([
      "ch1.opening",
      "c1-t1",
      "ch1.planA",
      "c1-t2",
      "ch1.planB",
      "ch1.sprout",
      "c1-t3",
      "ch1.planC",
      "ch1.acorn",
      "c1-t4",
      "ch1.coach",
      "ch1.canyon",
      "c1-t5",
      "ch1.askWhy",
      "ch1.knock",
      "c1-t7",
      "ch1.knockWon",
      "ch1.goAway",
      "c1-t8",
      "ch1.goodWhile",
      "ch1.oneNight",
      // The side stage last, with its comics: Continue leads down the main
      // trail first.
      "ch1.rump",
      "c1-s2",
      "ch1.rumpWon",
    ]);
  });
  it("turns to the side stages once the main trail is won, then is done", () => {
    const allMain = main.map((s) => won(s.id));
    const side = chapter.stages.filter((s) => s.trail === "side");
    expect(nextStage({ stages: allMain, claims: [] })).toBe(side[0].id);
    expect(
      nextStage({
        stages: [...allMain, ...side.map((s) => won(s.id))],
        claims: [],
      }),
    ).toBeNull();
  });
});

describe("a comic told once its chapter is over", () => {
  // Each side stage's comics tell of Echoes, a lamp or a festival the
  // chapter's end has already put right: they say they go back.
  const lateIn = (wonOf: (main: string[]) => string[]) =>
    STORY_CHAPTERS.flatMap((c) => {
      const main = c.stages.filter((s) => s.trail === "main").map((s) => s.id);
      const state = buildStoryState(
        {
          stages: STORY_CHAPTERS.filter((o) => o.order < c.order)
            .flatMap((o) => o.stages.map((s) => s.id))
            .concat(wonOf(main))
            .map((id) => won(id)),
          claims: [],
        },
        STORY_CHAPTERS.map((o) => ({ chapter: o.id, released: true })),
        STORY_CONTENT,
        STORY_CHAPTERS,
      ).chapters.find((s) => s.id === c.id)!;
      const stops = trailStops(c, state, NONE_READ);
      return COMICS.map((k) => k.id).filter((id) => toldLate(id, stops));
    });
  it("is every side stage's, from the chapter's last main stage on", () => {
    const sides = new Set(
      STORY_CHAPTERS.flatMap((c) => c.stages)
        .filter((s) => s.trail === "side")
        .map((s) => s.id),
    );
    const ofSides = COMICS.filter((c) =>
      sides.has("before" in c.place ? c.place.before : c.place.after),
    ).map((c) => c.id);
    expect(ofSides).toContain("ch3.wick");
    expect(lateIn((main) => main).sort()).toEqual(ofSides.sort());
  });
  it("is none while the last main stage is still to win", () => {
    expect(lateIn((main) => main.slice(0, -1))).toEqual([]);
  });
  it("is none for a comic that isn't on this trail", () => {
    expect(toldLate("nowhere", [])).toBe(false);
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

describe("after a comic read on the trail", () => {
  /** Chapter 1 won to its Keeper, chapter 2 out or not. */
  const after = (comicId: string, first: boolean, nextIsOut: boolean) => {
    const mains = chapter.stages.filter((s) => s.trail === "main");
    const state = buildStoryState(
      { stages: mains.map((s) => won(s.id)), claims: [] },
      STORY_CHAPTERS.map((c, i) => ({
        chapter: c.id,
        released: i === 0 || nextIsOut,
      })),
      STORY_CONTENT,
      STORY_CHAPTERS,
    );
    return viewAfterComic(
      comicId,
      first,
      chapter.order,
      stops,
      regionCards(state, STORY_CHAPTERS),
    );
  };
  const stops = trailStops(
    chapter,
    stateOf(NO_STORY_PROGRESS).chapters[0],
    NONE_READ,
  );
  const last = stopId(stops.at(-1)!);

  it("goes on to the stop after it", () => {
    expect(after("ch1.opening", true, true)).toEqual({
      region: 1,
      place: "trail",
      stop: "c1-t1",
    });
  });

  it("goes on to the next chapter's trail after the chapter's last one", () => {
    expect(stops.at(-1)!.kind).toBe("comic");
    expect(after(last, true, true)).toEqual({
      region: 2,
      place: "trail",
      stop: null,
    });
  });

  it("shows the next chapter on the world while it isn't open", () => {
    expect(after(last, true, false)).toEqual({
      region: 2,
      place: "world",
      stop: null,
    });
  });

  it("stays on the trail when the last one is read again", () => {
    expect(after(last, false, true)).toEqual({
      region: 1,
      place: "trail",
      stop: last,
    });
  });

  it("goes nowhere for a comic that isn't on this trail", () => {
    expect(after("ch9.nothing", true, true)).toBeNull();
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

// "How it all starts. Grab a snack." is said once: every later chapter's
// opening said it too (24 Dec 2026).
describe("the story's first comic", () => {
  it("is chapter 1's opening, and no other", () => {
    expect(COMICS.filter(startsStory).map((c) => c.id)).toEqual([
      "ch1.opening",
    ]);
  });
});

describe("a chapter with everything done", () => {
  const progress = {
    stages: chapter.stages.map((s) => won(s.id, 7)),
    claims: chapter.stages.map((s) => `stage:${s.id}`),
  };
  const state = stateOf(progress).chapters[0];
  const allRead = new Set(COMICS.map((c) => c.id));
  const stops = trailStops(chapter, state, allRead);

  it("rests on its last stop, not back on its first comic", () => {
    expect(nextStop(stops)).toBeNull();
    expect(stopId(restingStop(stops))).toBe(stopId(stops[stops.length - 1]));
  });

  it("rests on the next stop while there is one", () => {
    const fresh = trailStops(
      chapter,
      stateOf(NO_STORY_PROGRESS).chapters[0],
      NONE_READ,
    );
    expect(restingStop(fresh)).toBe(nextStop(fresh));
  });

  it("sends nobody after stars they already have", () => {
    const say = (stars: number) =>
      worldMarkup(
        { tab: "map", region: chapter.order, place: "world", stop: null },
        regionCards(
          stateOf({
            ...progress,
            stages: chapter.stages.map((s) => won(s.id, stars)),
          }),
          STORY_CHAPTERS,
        ),
        { leave: "play", offline: false, read: allRead },
      );
    expect(say(7)).toContain(t("storymap.doneAll"));
    expect(say(7)).not.toContain(t("storymap.done"));
    expect(say(1)).toContain(t("storymap.done"));
  });
});
