/** How long a limb may be (scripts/series/episodes/ep1/longest-limbs.ts). */
import { expect, test } from "vitest";
import { longestAllowed } from "../../scripts/series/episodes/ep1/longest-limbs";

test("one leg is let be a hair longer in one scene, and no arm ever", () => {
  expect(longestAllowed("voltkit", "legR", 70)).toBe(1.11);
  expect(longestAllowed("voltkit", "legR", 76)).toBe(1.1);
  expect(longestAllowed("voltkit", "legL", 70)).toBe(1.1);
  for (const arm of ["armL", "armR"])
    expect(longestAllowed("voltkit", arm, 70)).toBe(1.1);
});
