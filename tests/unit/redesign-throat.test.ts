import { afterEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";

const bodyOf = (dir: "down" | "left") => {
  useRedesign("cindrake", POLISHED.cindrake!);
  return creatureLayers("cindrake", dir, "normal").layers.body!;
};
afterEach(() => useRedesign("cindrake", null));

// Large on the App Store's header (25 Dec): a corner in the cream under the
// chin, and a neck line that stopped short beside a raised arm.
describe("Cindrake under the chin", () => {
  it.each(["down", "left"] as const)(
    "the throat runs out of the belly's own curve, with no corner (%s)",
    (dir) => {
      const patch = bodyOf(dir).match(
        /M([\d.]+) ([\d.]+)A([\d.]+) ([\d.]+) 0 1 1 [\d.]+ [\d.]+C.*?C[\d. ]+ ([\d.]+) ([\d.]+) [\d.]+ [\d.]+Z/,
      );
      expect(patch, "belly and throat in one shape").not.toBeNull();
      const [x, y, rx, ry, hx, hy] = patch!.slice(1).map(Number);
      // The oval's own direction where the throat leaves it, 30 degrees up.
      const oval = Math.atan2(-ry * Math.cos(Math.PI / 6), -rx / 2),
        throat = Math.atan2(hy - y, hx - x);
      expect(Math.abs(oval - throat)).toBeLessThan(0.05);
    },
  );
  it("the neck's lines thin out to nothing under the head", () => {
    const [, line] = bodyOf("down").match(
        / d="([^"]* 100 168Q[^"]*)" fill="none"/,
      )!,
      [, ...neck] = line.split(/(?=M)/);
    expect(neck).toHaveLength(2);
    // Round ends: they stay well behind the chin, which is 117 down beside it.
    for (const side of neck)
      expect(Number(side.match(/([\d.]+)$/)![1])).toBeLessThan(110);
  });
});
