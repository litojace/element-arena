/** The ball of a tail comes open into the tail that lies there: its flame and
 *  that one's light are handed over in one picture, so they must be in one
 *  place. */
import { describe, expect, it, vi } from "vitest";
import type { Placed } from "../../scripts/series/engine/stage";
import type { Studio } from "../../scripts/series/engine/studio";
import { curledEmberOf } from "../../scripts/series/props/laid-tail";
import { emberOf } from "../../scripts/series/props/tail-ball";

// (Only the places are asked: nothing is drawn.)
vi.mock("phaser", () => ({ default: {} }));

/** Pyranda, looking left, as the rig has him where he sits by the ball. */
const studio = {
  sizeOf: () => 2.344,
  figures: { joint: () => ({ x: 5.02, y: -6.35 }), facing: () => "left" },
} as unknown as Studio;
const sits = { id: "pyranda", x: 772, y: 612 } as Placed;

describe("a ball of a tail that comes open", () => {
  it("has its light, at the last, where the laid tail's is", () => {
    const ball = emberOf(studio, { ...sits, opens: 1, ballAside: -14 }),
      tail = curledEmberOf(studio, sits);
    // (In the place's units: 7 to the flame's half width.)
    expect(Math.abs(ball.x - tail.x)).toBeLessThan(3);
    expect(Math.abs(ball.y - tail.y)).toBeLessThan(3);
  });
});
