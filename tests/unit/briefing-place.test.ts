import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STAGE_PLACES } from "../../apps/client/src/briefing/stage-places";
import { groundOf } from "../../apps/client/src/briefing/place";

/** A phone's picture, a wide phone's, a desktop's: wide over high. */
const SHAPES = [667 / 375, 844 / 390, 852 / 393, 1440 / 900];
/** The button's top on a phone, percent of the height: feet below it would
 *  stand behind it. Stages nobody is sent to have only you, on the left. */
const ABOVE_THE_BUTTON = 11;
const ON_THE_PICTURE = 5;
const stages = new Map(
  STORY_CHAPTERS.flatMap((chapter) => chapter.stages).map((s) => [s.id, s]),
);

describe("the places of the briefings", () => {
  it.each(Object.entries(STAGE_PLACES))(
    "%s: %s has open floor for both sides",
    (id, place) => {
      const stage = stages.get(id)!;
      expect(stage).toBeDefined();
      const alone = ["medley", "first-tussle"].includes(stage.kind);
      for (const shape of SHAPES)
        expect(
          groundOf(place, shape).back,
          `${id} on ${place}, ${shape.toFixed(2)} wide over high`,
        ).toBeGreaterThanOrEqual(alone ? ON_THE_PICTURE : ABOVE_THE_BUTTON);
    },
  );
});
