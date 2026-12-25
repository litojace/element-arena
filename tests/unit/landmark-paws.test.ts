import type { CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import {
  seenPoint,
  type PartViews,
} from "../../apps/client/src/animation/part-point";
import type { CreaturePart } from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { LANDMARKS } from "../../apps/client/src/fx-bits/landmarks";

type Spot = readonly [CreaturePart, number, number, PartViews?];
/** The paws moves leave, and the champion's right one for each. */
const RIGHT: readonly [CharacterId, Spot][] = [
  ["voltkit", LANDMARKS.voltkit.pawR],
  ["auralynx", LANDMARKS.auralynx.paw],
  ["astrabun", LANDMARKS.astrabun.pawR],
];
/** Still in the paw's hollow: a paw is some 14 units across. */
const NEAR = 4.5;

/**
 * A move leaves the paw its champion has now: the arms rested another way (25
 * Dec) and the points stayed on the old paws, up to 21 units off, or half way
 * up an arm that is raised side on.
 */
describe("a move leaves the paw, not the place it used to be", () => {
  for (const [id, [part, x, y, views]] of RIGHT) {
    const hand = POLISHED[id]!.castHand!;
    for (const dir of ["down", "left", "up"] as const)
      for (const raised of hand[dir].raised ? [false, true] : [false])
        it(`${id}, ${dir}${raised ? ", raised" : ""}`, () => {
          const seen = seenPoint(id, dir, part, [x, y], views, { raised }),
            paw = raised ? hand[dir].raised! : hand[dir].at;
          expect(
            Math.hypot(seen[0] - paw[0], seen[1] - paw[1]),
            `${seen} beside the paw at ${paw}`,
          ).toBeLessThan(NEAR);
        });
  }
  it("Voltkit's far paw shows side on, ahead of its near one", () => {
    const [part, x, y, views] = LANDMARKS.voltkit.pawL,
      [farX, farY] = seenPoint("voltkit", "left", part, [x, y], views);
    expect(farX).toBeCloseTo(70.4, 0);
    expect(farY).toBeCloseTo(152, 0);
  });
});
