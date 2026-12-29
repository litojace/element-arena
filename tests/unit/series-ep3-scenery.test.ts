/** Episode 3's scenery shots (scripts/series/episodes/ep3/scenery). */
import { expect, test } from "vitest";
import { LANDINGS_AT } from "../../scripts/series/episodes/ep3/plan/moments";
import { SHOTS } from "../../scripts/series/episodes/ep3/plan/shots";
import { timedShots } from "../../scripts/series/episodes/ep3/plan/timing";
import { FORTY_FLOORS } from "../../scripts/series/episodes/ep3/scenery/forty-floors";
import { SCENERY } from "../../scripts/series/episodes/ep3/scenery/all";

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
  expect(numbers.slice(0, 4)).toEqual(["1", "2", "2b", "3"]);
  expect(numbers.at(-1)).toBe("62");
  expect(numbers[numbers.indexOf("47b") + 1]).toBe("48");
});
test("tired feet never climb quicker, and are up before the cut", () => {
  const waits = LANDINGS_AT.slice(1).map((at, i) => at - LANDINGS_AT[i]);
  waits
    .slice(1)
    .forEach((it, i) => expect(it).toBeGreaterThanOrEqual(waits[i]));
  expect(LANDINGS_AT.at(-1)).toBeLessThan(FORTY_FLOORS.seconds - 0.4);
});
