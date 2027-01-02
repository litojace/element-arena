// A floating champion's picture in a comic is stood by the lowest point of its
// bob: measured halfway, it sank through its line and hid its own shadow.
import { describe, expect, it } from "vitest";
import { lowestBob } from "../../apps/client/src/animation/hover";

/** Each one's ms a radian, as the rig bobs it. */
const PACES = { duskveil: 260, lumoth: 310, glacelle: 520 } as const;

describe("the lowest point of a floating champion's bob", () => {
  for (const [who, pace] of Object.entries(PACES))
    it(`${who}'s is the next one, within a bob`, () => {
      for (const from of [0, 5000, 5450, 7321]) {
        const at = lowestBob(who as keyof typeof PACES, "idle", from);
        expect(Math.sin(at / pace)).toBeCloseTo(-1, 6);
        expect(at).toBeGreaterThanOrEqual(from);
        expect(at).toBeLessThan(from + 2 * Math.PI * pace);
      }
    });
  // Moved to a bob it doesn't have, a sitting Auralynx's cape was pictured
  // hanging under its feet.
  it.each(["sit", "defeat"] as const)(
    "is any moment for one on the ground (%s)",
    (state) => {
      for (const who of ["auralynx", "duskveil", "lumoth"] as const)
        expect(lowestBob(who, state, 5000)).toBe(5000);
    },
  );
  it("is any moment for one that stands", () => {
    expect(lowestBob("shadopus", "idle", 5000)).toBe(5000);
  });
});
