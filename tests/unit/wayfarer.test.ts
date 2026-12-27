import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import type { RedesignView } from "../../apps/client/src/champion-redesign/registry";
import { WAYFARER } from "../../apps/client/src/skins/tailored/wayfarer";

/** Wayfarer is Rare: one well-cut garment and one accessory, with no light. */
const VIEWS: readonly RedesignView[] = ["down", "left", "up"];
const drawn = (skin: string, dir: RedesignView) =>
  Object.values(
    creatureLayers(skin.split("-")[0] as CharacterId, dir, "normal", {
      skin,
      stage: 1,
    }).layers,
  ).join("");

describe("Wayfarer", () => {
  it("dresses all eighteen champions", () => {
    expect(Object.keys(WAYFARER)).toHaveLength(18);
  });

  it.each(Object.keys(WAYFARER))("%s: nothing of it shines", (skin) => {
    for (const dir of VIEWS) {
      expect(drawn(skin, dir), dir).not.toContain("data-glow");
      expect(drawn(skin, dir), dir).not.toContain('class="lume"');
    }
  });

  it.each(["wombolder-wayfarer", "mossloth-wayfarer"])(
    "%s: its slouched hat leans to the same side of the body in every view",
    (skin) => {
      /** How far across the picture the crown's highest point is. */
      const peak = (dir: RedesignView) => {
        const [, crown] = /data-hat="worn".*?<path d="([^"]+)"/s.exec(
          drawn(skin, dir),
        )!;
        const points = [...crown!.matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(
          ([, x, y]) => [Number(x), Number(y)] as const,
        );
        return points.reduce((high, at) => (at[1] < high[1] ? at : high))[0];
      };
      expect(peak("down")).toBeLessThan(98);
      expect(peak("up")).toBeGreaterThan(102);
    },
  );
});
