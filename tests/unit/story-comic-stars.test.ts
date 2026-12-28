import { describe, expect, it } from "vitest";
import {
  STARS,
  starAt,
} from "../../apps/client/src/story/comic/cast/seeing-stars";
import {
  hasMoreOn,
  inOwnLook,
  poseKey,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";

// Stars round a dizzy head (cast/seeing-stars.ts).
const stars = (now: number) =>
  Array.from({ length: STARS }, (_, i) => starAt(i, now));

describe("seeing stars in a comic", () => {
  it("keeps them apart all the way round, so they never read as one", () => {
    for (let now = 0; now < 3000; now += 25) {
      const all = stars(now);
      for (const [i, a] of all.entries())
        for (const b of all.slice(i + 1))
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.size);
    }
  });

  it("passes in front of the head on the near side only, bigger there", () => {
    for (const now of [0, 700, 1500])
      for (const far of stars(now).filter((s) => !s.near))
        for (const near of stars(now).filter((s) => s.near)) {
          expect(near.y).toBeGreaterThan(far.y);
          expect(near.size).toBeGreaterThan(far.size);
        }
  });

  it("is a picture of its own, sized without the stars", () => {
    const order: PoseOrder = {
      who: "lumoth",
      skin: null,
      pose: "sit",
      at: 0,
      facing: "down",
      shell: false,
    };
    const dizzy = { ...order, stars: true };
    expect(poseKey(dizzy)).not.toBe(poseKey(order));
    expect(hasMoreOn(dizzy)).toBe(true);
    expect(hasMoreOn(order)).toBe(false);
    expect(poseKey(inOwnLook(dizzy))).toBe(poseKey(order));
  });
});
