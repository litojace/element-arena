import { describe, expect, it } from "vitest";
import {
  changeFrom,
  faultsOf,
  type LegLineAt,
} from "../../scripts/series/leg-lines";

/** A line round a circle, as thick as `thick` says at each share of its way. */
function lineWith(thick: (share: number) => number, turns = false): LegLineAt {
  const count = 120,
    shares = Array.from({ length: count }, (_, i) => i / count);
  return {
    ...{ name: "a leg", frame: 1, turns },
    edge: shares.map((share) => ({
      x: 20 * Math.cos(share * 2 * Math.PI),
      y: 20 * Math.sin(share * 2 * Math.PI),
    })),
    over: shares.map(thick),
    past: shares.map(() => 1),
    joined: shares.map(() => 0),
    covered: shares.map(() => false),
  };
}
const none = lineWith(() => 0),
  hair = lineWith((share) => 0.12 * Math.sin(share * Math.PI)),
  tapered = lineWith((share) => Math.sin(share * Math.PI)),
  blunt = lineWith((share) => (share > 0.3 && share < 0.7 ? 1 : 0));

describe("the check of the lines at knee and heel", () => {
  it("finds a blunt end, and none in a line thin at both ends", () => {
    expect(faultsOf(blunt)).toHaveLength(1);
    expect(faultsOf(tapered)).toHaveLength(0);
  });
  it("finds a line that is there all at once, not one that fades in", () => {
    expect(changeFrom(none, tapered)).toHaveLength(1);
    expect(changeFrom(none, hair)).toHaveLength(0);
    expect(changeFrom(hair, tapered)).toHaveLength(0);
  });
  it("leaves one who turns round alone", () => {
    expect(
      changeFrom(
        none,
        lineWith((share) => Math.sin(share * Math.PI), true),
      ),
    ).toHaveLength(0);
  });
});
