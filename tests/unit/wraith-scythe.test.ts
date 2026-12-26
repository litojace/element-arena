import { describe, expect, it } from "vitest";
import type { Pt } from "../../apps/client/src/ultimate-fx/solids";
import type { WraithPose } from "../../apps/client/src/ultimate-fx/wraith-figure";
import { scytheHeld } from "../../apps/client/src/ultimate-fx/wraith-scythe";

/** The wraith, risen, over a circle 134 below its hood. */
const risen: WraithPose = {
    ...{ x: 0, y: 0, long: 90, drag: { x: 0, y: 0 } },
    ...{ face: 1, bow: 0, time: 0, seed: 0 },
  },
  ring = { x: 0, y: 134 };
/** Between two of its touches (s), and from one moment looked at to the next. */
const EVERY = 0.5,
  STEP = 1 / 240;
const apart = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

describe("the wraith's scythe", () => {
  /** Every moment of four blows, as it looks right, turns round, looks left. */
  const moments = Array.from({ length: (4 * EVERY) / STEP }, (_, i) => {
    const time = i * STEP,
      turn = Math.min(1, Math.max(-1, 1 - (time - 0.9) * 9)),
      n = Math.floor(time / EVERY),
      side = n * EVERY < 1 ? 1 : -1;
    return {
      time,
      ...scytheHeld(risen, turn, ring, 46, {
        t: time - n * EVERY,
        side,
        force: 1,
      }),
    };
  });

  it("never jumps, from one blow into the next", () => {
    for (const part of ["foot", "head"] as const)
      moments.slice(1).forEach((now, i) => {
        const moved = apart(now[part], moments[i]![part]);
        expect(moved, `its ${part} at ${now.time}`).toBeLessThan(24);
      });
    moments.slice(1).forEach((now, i) => {
      const moved = apart(now.hook, moments[i]!.hook);
      expect(moved, `its blade at ${now.time}`).toBeLessThan(14);
    });
  });

  it("has both hands on its pole, whatever it does", () => {
    for (const { foot, head, grips, time } of moments)
      for (const hand of grips)
        expect(
          apart(foot, hand) + apart(hand, head) - apart(foot, head),
          `a hand at ${time}`,
        ).toBeLessThan(0.01);
  });

  it("rests beside the hood, its pole in sight", () => {
    for (const turn of [1, -1]) {
      const { foot, head } = scytheHeld(risen, turn, ring, 46);
      // The hood is 23 wide to its back, from 31 above its middle to 20 below.
      for (let y = -30; y <= 6; y += 4) {
        const k = (y - foot.y) / (head.y - foot.y);
        expect(Math.abs(foot.x + (head.x - foot.x) * k)).toBeGreaterThan(24);
      }
      expect(head.y).toBeLessThan(-45);
    }
  });

  it("breaks off a blow without a jump when it takes somebody", () => {
    const at = (force: number) =>
      scytheHeld(risen, 1, ring, 46, { t: 0.16, side: 1, force });
    for (let force = 1; force > 0; force -= 0.1)
      expect(
        apart(at(force).head, at(Math.max(0, force - 0.1)).head),
      ).toBeLessThan(45);
    expect(apart(at(0).head, scytheHeld(risen, 1, ring, 46).head)).toBeLessThan(
      0.01,
    );
  });
});
