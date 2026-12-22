// A stage's own opening (story/openings/): said when its comic was skipped
// or read another day, once, and never after the comic was just read.
import { beforeEach, describe, expect, it } from "vitest";
import {
  comicClosed,
  forgetOpenings,
  openingDue,
  openingHeard,
} from "../../apps/client/src/story/openings/opening-heard";
import { STAGE_OPENINGS } from "../../apps/client/src/story/openings/openings";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { storyStage } from "../../packages/shared/src/story/catalog";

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
});
