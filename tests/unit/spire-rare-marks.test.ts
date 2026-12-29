import { describe, expect, it } from "vitest";
import { wardPlates } from "../../apps/client/src/battle/spire-rare-fx";
import { SPIRE_PAIR, SPIRE_RARE } from "../../packages/shared/src/spire-rares";

// The golden shield's plates say how much of it is left: a player reads them
// in the middle of a fight, so they never lie about it.
describe("the golden shield's plates", () => {
  it("goes out plate by plate as the shield wears down", () => {
    const seen = [0.3, 0.25, 0.2, 0.15, 0.1, 0.05, 0.01].map(wardPlates);
    expect(seen).toEqual([...seen].sort((a, b) => b - a));
    expect(seen[0]).toBe(8);
  });
  it("shows one plate while anything of the shield is left", () => {
    expect(wardPlates(0.001)).toBe(1);
  });
  it("is whole for the biggest shield a blessing gives, and never more", () => {
    const biggest = Math.max(
      SPIRE_RARE.finish.share,
      SPIRE_RARE.overflow.share,
      SPIRE_PAIR.feast.share,
    );
    expect(wardPlates(biggest)).toBe(8);
    expect(wardPlates(1)).toBe(8);
  });
});
