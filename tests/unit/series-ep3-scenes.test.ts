import { expect, test } from "vitest";
import {
  CUT_SHOTS,
  FILM_SECONDS,
} from "../../scripts/series/episodes/ep3/plan/cut";
import {
  scenes,
  theScene,
} from "../../scripts/series/episodes/ep3/plan/scenes";

test("episode 3's scenes hold every shot once, in the film's order", () => {
  expect(scenes().flatMap(({ shots }) => shots)).toEqual(CUT_SHOTS);
  expect(scenes().reduce((sum, it) => sum + it.lasts, 0)).toBeCloseTo(
    FILM_SECONDS,
    5,
  );
});
test("a scene is named by its number, and another is refused", () => {
  expect(theScene(1).shots.map(({ name }) => name)).toEqual([
    "1",
    "2",
    "2b",
    "3",
    "3b",
    "4",
    "5",
  ]);
  expect(() => theScene(13)).toThrow("no scene 13");
});
