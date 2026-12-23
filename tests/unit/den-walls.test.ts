// Where Inkpurr hangs on a wall (docs/den-keepers.md, "Between the
// fighters"): LEAD, 23 Dec: with a whole wall free, not half behind the
// player's own ear and hand.
import { expect, it } from "vitest";
import { overlap } from "../../apps/client/src/story/den-keepers/rooms/fits";
import { grown } from "../../apps/client/src/story/den-keepers/sight";
import { DENS, live, SIGHTS, worldIn } from "./helpers/den-lives";
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

/** It touches a fighter's part with less than this between them, units. */
const TOUCH = 10;

it("on a wall it is seldom at a fighter's side", () => {
  let onWalls = 0,
    touching = 0;
  for (const den of DENS)
    for (const stage of ["667x375/1", "852x393/1", "852x393/4"]) {
      const world = worldIn(den, stage, 3);
      live(world, 150, () => {
        const ink = world.places().find((p) => p.id === "gloomshade");
        if (!ink || ink.going || ink.at.surface.kind !== "wall") return;
        onWalls++;
        const near = grown(ink.at.box, TOUCH);
        if (
          SIGHTS[stage].fighters.some((f) =>
            f.parts.some((part) => overlap(part, near)),
          )
        )
          touching++;
      });
    }
  expect(onWalls).toBeGreaterThan(1000);
  expect(touching / onWalls).toBeLessThan(0.15);
});
