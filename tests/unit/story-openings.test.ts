// A stage's own opening (story/openings/): said when its comic was skipped
// or read another day, once, and never after the comic was just read.
import { beforeEach, describe, expect, it } from "vitest";
import {
  comicClosed,
  forgetOpenings,
  openingDue,
  openingHeard,
} from "../../apps/client/src/story/openings/opening-heard";
import {
  STAGE_OPENINGS,
  TWIN_LINES,
} from "../../apps/client/src/story/openings/openings";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { FINALE_OPENINGS } from "../../apps/client/src/story/openings/finale-openings";
import { storyStage } from "../../packages/shared/src/story/catalog";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/drafts/finale";
import { FINALE_COMICS } from "../helpers/finale-comics";

beforeEach(forgetOpenings);

describe("a stage's own opening", () => {
  it("is said to a player who hasn't just read its comic", () => {
    expect(openingDue("c1-t1")).toBe(STAGE_OPENINGS["c1-t1"]);
    comicClosed("ch1.opening", true);
    expect(openingDue("c1-t1")).toBe(STAGE_OPENINGS["c1-t1"]);
  });

  it("isn't said to one who read it to the end", () => {
    comicClosed("ch1.opening", false);
    expect(openingDue("c1-t1")).toBeUndefined();
  });

  it("is said once, not before every try", () => {
    openingHeard("c1-t1");
    expect(openingDue("c1-t1")).toBeUndefined();
  });

  it("is nothing for a stage without one", () => {
    expect(openingDue("c1-t2")).toBeUndefined();
  });

  it("names a stage and a comic there are", () => {
    for (const [id, opening] of Object.entries(STAGE_OPENINGS)) {
      expect(storyStage(id)?.stage.id).toBe(id);
      expect(COMICS.map((c) => c.id)).toContain(opening!.standsFor);
    }
  });

  it("has one for each of the finale's stages, for the comic before it", () => {
    const stages = FINALE_CHAPTER.stages.map((s) => s.id);
    expect(Object.keys(FINALE_OPENINGS)).toEqual(stages);
    // The last comic read before a stage: its own, or the one after the stage before.
    const comicBefore = (i: number) =>
      FINALE_COMICS.filter(
        ({ place }) =>
          ("before" in place && place.before === stages[i]) ||
          ("after" in place && place.after === stages[i - 1]),
      ).at(-1)?.id;
    expect(stages.map((id) => FINALE_OPENINGS[id]!.standsFor)).toEqual(
      stages.map((_, i) => comicBefore(i)),
    );
  });

  it("ends on the twin line for the champion who meets itself, no one else", () => {
    const twin = TWIN_LINES["c3-t1"]!;
    const own = STAGE_OPENINGS["c3-t1"]!.lines;
    expect(openingDue("c3-t1", "duskveil")!.lines).toEqual([...own, twin]);
    expect(openingDue("c3-t1", "voltkit")!.lines).toEqual(own);
    // Its comic just read: the twin line is new all the same.
    comicClosed("ch3.opening", false);
    expect(openingDue("c3-t1", "duskveil")!.lines).toEqual([twin]);
    expect(openingDue("c3-t1", "voltkit")).toBeUndefined();
    openingHeard("c3-t1");
    expect(openingDue("c3-t1", "duskveil")).toBeUndefined();
  });

  it("gives a twin line only where that champion can be met", () => {
    for (const [id, twin] of Object.entries(TWIN_LINES)) {
      const stage = storyStage(id)!.stage;
      const met = [
        ...stage.foes.map((f) => ("champion" in f ? f.champion : undefined)),
        ...(stage.allies ?? []),
      ];
      expect(met, id).toContain(twin!.who);
    }
  });
});
