import { describe, expect, it } from "vitest";
import {
  armhole,
  sewnBeside,
} from "../../apps/client/src/skins/tailored/armhole";
import type { Pt } from "../../apps/client/src/champion-redesign/kit";
import { PYRANDA_ARMS } from "../../apps/client/src/skins/tailored/folded-arms";
import { foldedSleeves } from "../../apps/client/src/skins/tailored/folded-sleeves";
import { ORANGE } from "../../apps/client/src/skins/tailored/neon-campus/pyranda/cloth";

/**
 * A raised arm that hangs low shows its shoulder past the head: the sleeve is
 * whole there, and the paw comes out of its middle (owner, 31 Dec).
 */
describe("a raised sleeve", () => {
  const side = (x: number): Pt[] =>
    Array.from({ length: 11 }, (_, i) => [x, 117 + i * 2]);

  it("rounds over the shoulder, and is not cut across", () => {
    const { cut, ends } = armhole(
      { upper: side(70), lower: side(90) },
      sewnBeside("down", true),
      "#000000",
    );
    const { upper, lower } = cut;
    expect(upper[0]).toEqual(lower[0]);
    expect(upper[0][0]).toBeCloseTo(80);
    expect(upper[0][1]).toBeLessThan(117);
    expect(ends).not.toBe("");
    // It opens out from there, and is as wide as ever further down.
    const widths = upper.map(([x], i) => lower[i][0] - x);
    expect(widths).toEqual([...widths].sort((a, b) => a - b));
    expect(widths.at(-1)).toBe(20);
  });

  it("stays tucked under its bodice at rest and from behind", () => {
    expect(sewnBeside("down", false)).toBe("under");
    expect(sewnBeside("up", true)).toBe("under");
  });

  it("is sewn round the arm Pyranda raises, paw in the middle", () => {
    const sleeves = foldedSleeves({
      cut: { fabric: ORANGE, ink: "#000000", ease: [2, 2, 2] },
      wrist: 0.62,
      span: [70, 122, 132, 148],
      shade: [112, 130],
    })({ dir: "down", armsDir: "down", arms: "raised" } as never);
    const [x] = PYRANDA_ARMS.raised.front;
    expect(sleeves.armR?.cuffEnds?.[0]).toBeCloseTo(x);
    expect(sleeves.armL?.cuffEnds?.[0]).toBeCloseTo(200 - x);
  });
});
