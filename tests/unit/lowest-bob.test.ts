// A floating champion's picture in a comic is stood by the lowest point of its
// bob: measured halfway, it sank through its line and hid its own shadow.
import { describe, expect, it } from "vitest";
import { lowestBob } from "../../apps/client/src/animation/rig";

/** Each one's ms a radian, as the rig bobs it. */
const PACES = { duskveil: 260, lumoth: 310, glacelle: 520 } as const;

describe("the lowest point of a floating champion's bob", () => {
  for (const [who, pace] of Object.entries(PACES))
    it(`${who}'s is the next one, within a bob`, () => {
      for (const from of [0, 5000, 5450, 7321]) {
        const at = lowestBob(who as keyof typeof PACES, from);
        expect(Math.sin(at / pace)).toBeCloseTo(-1, 6);
        expect(at).toBeGreaterThanOrEqual(from);
        expect(at).toBeLessThan(from + 2 * Math.PI * pace);
      }
    });
  it("is any moment for one that stands", () => {
    expect(lowestBob("shadopus", 5000)).toBe(5000);
  });
});
