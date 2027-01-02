/** Episode 3's scenery shots (scripts/series/episodes/ep3/scenery). */
import {
  goesTo,
  onTheFlight,
  turnedToUs,
} from "../../scripts/series/episodes/ep3/scenery/up-the-flight";
import { expect, test, vi } from "vitest";
import {
  BREATHS,
  LANDINGS_AT,
  STAIR_STEPS,
  TURNS_TO_US,
} from "../../scripts/series/episodes/ep3/plan/moments";
import { SHOTS } from "../../scripts/series/episodes/ep3/plan/shots";
import { timedShots } from "../../scripts/series/episodes/ep3/plan/timing";
import { FORTY_FLOORS } from "../../scripts/series/episodes/ep3/scenery/forty-floors";
import { SCENERY } from "../../scripts/series/episodes/ep3/scenery/all";

/** (Its shadows are cast by living figures, who need a browser: not asked for.) */
vi.mock("../../scripts/series/episodes/ep3/cast/five-shadows", () => ({}));

test("the plan has each scenery shot, in order and as long as it is", () => {
  const keys = SCENERY.map(({ key }) => key),
    planned = SHOTS.filter(
      ({ key, scenery }) => scenery || (key && keys.includes(key)),
    );
  expect(planned.map(({ key, quiet }) => [key, quiet])).toEqual(
    SCENERY.map(({ key, seconds }) => [key, seconds]),
  );
});
test("scenery takes no number from the other shots", () => {
  const numbers = timedShots().map((it) => it.number);
  expect(numbers.slice(0, 4)).toEqual(["1", "2", "3", "3b"]);
  expect(numbers.at(-1)).toBe("62");
  expect(numbers[numbers.indexOf("47b") + 1]).toBe("49");
});
test("tired feet: no floor quicker than the one before, and a stop at the top", () => {
  const floors = LANDINGS_AT.slice(1).map((at, i) => at - LANDINGS_AT[i]);
  floors.forEach((it) => expect(it).toBeGreaterThanOrEqual(0.8));
  STAIR_STEPS.forEach((steps, k) => {
    expect(steps[0]).toBeGreaterThan(LANDINGS_AT[k]);
    expect(steps.at(-1)).toBeLessThan(LANDINGS_AT[k + 1] ?? TURNS_TO_US.from);
  });
});
test("the climb goes up the way it faces, flight after flight", () => {
  STAIR_STEPS.forEach((steps, k) => {
    const from = onTheFlight(LANDINGS_AT[k], k),
      to = onTheFlight(steps.at(-1)! + 0.3, k);
    expect(Math.sign(to.x - from.x)).toBe(goesTo(k).way);
    expect(to.up - from.up).toBeGreaterThan(20);
    // Seen from the side for as long as it is on its way.
    expect(turnedToUs(steps.at(-1)! + 0.05, k)).toBe(0);
  });
});
test("at the window it has time to breathe out, and then to rest", () => {
  const { seconds } = FORTY_FLOORS;
  expect(seconds - TURNS_TO_US.until).toBeGreaterThanOrEqual(1 - 1e-6);
  expect(seconds - BREATHS.at(-1)!.until).toBeGreaterThanOrEqual(0.2 - 1e-6);
  expect(BREATHS[0].from).toBeGreaterThan(TURNS_TO_US.until);
});
