import { describe, expect, it } from "vitest";
import { shutTogether } from "../../scripts/series/shut-together";

/** Voltkit and Mossloth in the second where nobody moves (looks.ts). */
const frames = (voltkit: number, mossloth: number) =>
  [60.7, 60.73, 60.77].map((t) => ({
    t,
    eyes: new Map([
      ["voltkit", voltkit],
      ["mossloth", mossloth],
    ] as const),
  }));

describe("two who blink at once", () => {
  it("lose the look between them", () => {
    const [found] = shutTogether(frames(-0.5, 0.1));
    expect(found.who).toEqual(["voltkit", "mossloth"]);
    expect(found.on).toBeDefined();
  });
  it("don't when one only holds its lids low", () => {
    expect(shutTogether(frames(0.35, -0.5))).toEqual([]);
  });
});
