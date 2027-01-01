// What flies off a comic's figure flies off somebody who is there
// (story/comic/cast/champion.ts).
import { describe, expect, it, vi } from "vitest";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { championRig } from "../../apps/client/src/story/comic/cast/champion";
import { fakeScene } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

/** The sparks in the air after half a second of its cheer, seen `alpha`. */
function cheerSparks(alpha: number) {
  const order = {
    who: "wombolder",
    skin: null,
    pose: "victory",
    facing: "down",
    at: 0.5,
    shell: false,
  } as const;
  const rig = championRig(order.who, order, {} as never)(
    fakeScene().scene,
    0,
    order,
  );
  const render = vi.spyOn(FighterRig.prototype, "render");
  for (let now = 0; now <= 500; now += 16)
    rig.render(
      { order, held: "victory", speed: 0, mood: undefined, changed: 0 },
      0,
      0,
      now,
      1,
      alpha,
    );
  const drawn = render.mock.contexts[0] as unknown as { particles: unknown[] };
  render.mockRestore();
  return drawn.particles.length;
}

describe("a comic figure's sparks", () => {
  // Chapter 1's opening: Wombolder cheers from its panel's start and leaps
  // out of its hole a third of a second later. Its stars hung there first.
  it("wait until it has come in", () => {
    expect(cheerSparks(1)).toBeGreaterThan(0);
    expect(cheerSparks(0)).toBe(0);
  });
});
