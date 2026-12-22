import { describe, expect, it } from "vitest";
import {
  FINALE_T1,
  FINALE_T2,
  FINALE_T3,
  FINALE_T4,
  FINALE_T5,
} from "../../packages/shared/src/story/drafts/finale";
import { FINALE_COMICS } from "../helpers/finale-comics";

describe("the finale's comics", () => {
  // They aren't in comics.ts until chapters 2 to 7 are, so the test every
  // listed comic has doesn't see a stage id that nobody has.
  const stages = [FINALE_T1, FINALE_T2, FINALE_T3, FINALE_T4, FINALE_T5].map(
    (s) => s.id,
  );
  it.each(FINALE_COMICS)("$id is placed at a stage", (c) => {
    expect(stages).toContain(
      "before" in c.place ? c.place.before : c.place.after,
    );
  });
});
