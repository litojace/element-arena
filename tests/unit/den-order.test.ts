// How near the camera the small Keepers' ways are (docs/den-keepers.md, "Who
// is in front"); who is in front of whom in each den: ./helpers/den-suites/.
import { expect, it } from "vitest";
import {
  AIR_Y,
  depthOf,
} from "../../apps/client/src/story/den-keepers/moves/depth";

it("a flier is between those who walk and those who rest", () => {
  const z = (way: "fly" | "walk", y: number) =>
    depthOf({
      way,
      samples: [{ t: 0, x: 0, y, heading: 0, gone: 0 }],
    });
  expect(z("fly", 300)).toBe(AIR_Y);
  expect(z("walk", 465)).toBeLessThan(AIR_Y);
  expect(AIR_Y).toBeLessThan(488);
});
