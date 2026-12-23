import { describe, expect, it } from "vitest";
import {
  cragmuffPlacements,
  cragmuffPose,
  type CragmuffCue,
} from "../../apps/client/src/boss-cragmuff";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import { TODAY } from "../../apps/client/src/boss-redesign/cragmuff/skeleton";
import { lying } from "../../apps/client/src/story/comic/cast/cragmuff-rig";

const STILL: CragmuffCue = {
  time: 0,
  breath: 0,
  phase: 1,
  reduced: true,
  charge: 0,
  charging: false,
  slam: 0,
  impact: 0,
  debris: 0,
  transform: 0,
  crash: 0,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  dazed: false,
  hurt: 0,
  dead: false,
  deathAge: 0,
  stride: 0,
  speed: 0,
};

/** How far each hoof moves off where it stands when Cragmuff lies down. */
const hoovesMove = (
  body: "today" | "redrawn",
  build: typeof TODAY,
): number[] => {
  const hooves = (down: number) =>
    cragmuffPlacements(
      { ...cragmuffPose(STILL), ...lying(down, body) },
      0,
      1,
      0,
      true,
      "raid",
      build,
    ).hooves.map((h) => h.y);
  const standing = hooves(0).sort((a, b) => a - b);
  return hooves(1)
    .sort((a, b) => a - b)
    .map((y, i) => Math.abs(y - standing[i]));
};

describe("Cragmuff lying down in a comic", () => {
  it.each([
    ["today", TODAY],
    ["redrawn", CRAGMUFF_A.build],
  ] as const)("keeps its hooves on the floor: %s", (body, build) => {
    for (const off of hoovesMove(body, build)) expect(off).toBeLessThan(3);
  });

  // With today's measures it balanced on its coat's point, no hoof in sight.
  it("leaves the redrawn body's hooves out of the wool", () => {
    expect(lying(1, "redrawn").tuckF).toBe(0);
    expect(lying(1, "redrawn").tuckB).toBe(0);
  });
});
