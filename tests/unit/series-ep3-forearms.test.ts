/** Pyranda's forearms on the edge of the stairs (props/forearm-lay.ts). */
import { expect, test } from "vitest";
import { atRaised } from "../../scripts/series/episodes/ep3/props/forearm-lay";

test("a forearm that isn't up yet is behind the edge, and shades no floor", () => {
  const { elbowUp, inFront, shade } = atRaised(-16);
  expect(elbowUp).toBeLessThan(-8);
  expect(inFront).toBe(false);
  expect(shade).toBe(0);
});
test("only one that lies on the floor is in front of the edge", () => {
  expect([7, 1, 0].map((it) => atRaised(it).inFront)).toEqual([
    false,
    false,
    true,
  ]);
  expect(atRaised(0).shade).toBe(1);
});
