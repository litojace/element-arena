import { describe, expect, it, vi } from "vitest";
import { fakeRig, type Drawn } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

/** How strong each circle was filled, in the order drawn. */
const strengths = (drawn: Drawn[]) =>
  drawn.flatMap(([name, args], i) =>
    name === "fillCircle" ? [drawn[i - 1][1][1]] : [],
  );

/**
 * Duskveil's two wisps are part of its body to a player (owner's LEAD,
 * 25 Dec): in stealth they stayed bright beside a figure half gone.
 */
describe("Duskveil's wisps", () => {
  it("fade with its body", () => {
    const whole = strengths(fakeRig("duskveil").frame(5000)),
      half = strengths(fakeRig("duskveil").frame(5000, {}, 0.5));
    expect(whole).toHaveLength(4);
    expect(half).toHaveLength(4);
    half.forEach((strength, i) =>
      expect(strength).toBeCloseTo(whole[i] * 0.5, 5),
    );
  });
});
