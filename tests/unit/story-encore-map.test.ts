// The Encore's way in on the story map (story/world/encore.ts): which stage
// offers it, what its card's buttons ask for, and its mark on the trail.
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../../apps/client/src/story/story-start", () => ({
  askStoryStage: vi.fn(() => Promise.resolve()),
}));
vi.mock("../../apps/client/src/story/comic/read-comic", () => ({
  readComic: vi.fn(),
}));
vi.mock("../../apps/client/src/story/world/map-cover", () => ({
  coverTheMap: () => ({
    left: new Promise(() => {}),
    lift: vi.fn(),
    handOver: vi.fn(),
  }),
}));
vi.mock("../../apps/client/src/story/world/world-map", () => ({
  openWorldMap: vi.fn(),
}));
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { askStoryStage } from "../../apps/client/src/story/story-start";
import {
  encoreBlock,
  encoreMark,
  encoreStatus,
  goalsHeading,
  stageButtons,
  withEncore,
} from "../../apps/client/src/story/world/encore";
import { openStoryMap } from "../../apps/client/src/story/world/story-entry";
import { openWorldMap } from "../../apps/client/src/story/world/world-map";
import { storyStage } from "../../packages/shared/src/story/catalog";

const HARD = { encore: "hard" as const };
const won = (stars: number, encore = false, open = true) => ({
  open,
  stars,
  encore,
});

describe("where a stage's Encore stands", () => {
  it("opens with the third star, and not before", () => {
    for (const stars of [0, 1, 3, 5])
      expect(encoreStatus(HARD, won(stars))).toBe("stars");
    expect(encoreStatus(HARD, won(7))).toBe("open");
    expect(encoreStatus(HARD, won(7, true))).toBe("won");
  });
  it("is nowhere for a stage without one, or one still locked", () => {
    expect(encoreStatus({ encore: null }, won(7))).toBe("none");
    expect(encoreStatus(HARD, won(0, false, false))).toBe("none");
    expect(encoreStatus(HARD, undefined)).toBe("none");
  });
});

describe("the stage's card and stop", () => {
  it("offers Play alone, then Play and the Encore in gold", () => {
    for (const status of ["none", "stars"] as const) {
      const alone = stageButtons("c1-t1", status);
      expect(alone).toContain('is-primary" data-wm-play="c1-t1"');
      expect(alone).not.toContain("data-wm-encore");
      expect(encoreBlock("c1-t1", status)).toBe("");
      expect(encoreMark(status)).toBe("");
    }
    for (const status of ["open", "won"] as const) {
      const both = stageButtons("c1-t1", status);
      expect(both).toContain('"ui-btn" data-wm-play="c1-t1"');
      expect(both).toContain('is-primary" data-wm-encore="c1-t1"');
    }
  });
  it("says what the three stars open only while they are to win", () => {
    expect(goalsHeading("stars")).toContain("Encore");
    expect(goalsHeading("none")).toContain("wm-sub");
    expect(goalsHeading("none")).not.toContain("Encore");
    expect(goalsHeading("open")).toBe("");
  });
  it("lights the note, and says so aloud, only once it is won", () => {
    expect(encoreMark("open")).not.toContain("is-won");
    expect(encoreMark("won")).toContain("is-won");
    expect(withEncore("Stage 1", "open")).toBe("Stage 1");
    expect(withEncore("Stage 1", "won")).toContain("Encore");
  });
});

describe("a chapter's own line on an Encore", () => {
  const KEY = "story.encore.c1-t1";
  const english = MESSAGES.en as Record<string, string>;
  afterEach(() => void delete english[KEY]);
  it("stands in place of the plain one", () => {
    const plain = encoreBlock("c1-t1", "open");
    english[KEY] = "Everyone hits twice as hard";
    expect(encoreBlock("c1-t1", "open")).toContain(english[KEY]);
    expect(encoreBlock("c1-t2", "open")).toBe(plain);
  });
  it("names a stage that has an Encore, in every language", () => {
    for (const { id } of LOCALES)
      for (const key of Object.keys(MESSAGES[id]))
        if (key.startsWith("story.encore."))
          expect(
            storyStage(key.slice("story.encore.".length))?.stage.encore,
            `${id} ${key}`,
          ).toBeTruthy();
  });
});

describe("the map's way to the server", () => {
  it("asks for the Encore when the Encore was pressed", async () => {
    vi.stubEnv("DEV", true);
    await openStoryMap({ api: vi.fn(), leave: "play" });
    const hooks = vi.mocked(openWorldMap).mock.lastCall![0];
    hooks.play("c1-t1", true);
    expect(askStoryStage).toHaveBeenLastCalledWith("c1-t1", true);
    hooks.play("c1-t1", false);
    expect(askStoryStage).toHaveBeenLastCalledWith("c1-t1", false);
    vi.unstubAllEnvs();
  });
});
