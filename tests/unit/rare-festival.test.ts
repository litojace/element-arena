import type { CharacterId } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { RARE_FESTIVAL } from "../../apps/client/src/skins/tailored/rare-festival/index";
import "../../apps/client/src/skins/tailored/index";
import { roundFace } from "../../apps/client/src/skins/tailored/wraith";

// The 14 single Rares of the festival set: one garment, one accessory, no
// light of their own.
const RARES = Object.keys(RARE_FESTIVAL).map(
  (skin) => [skin, skin.slice(0, skin.indexOf("-")) as CharacterId] as const,
);
const VIEWS = ["down", "left", "right", "up"] as const;
const drawn = (
  id: CharacterId,
  dir: (typeof VIEWS)[number],
  skin: string | null,
) => creatureLayers(id, dir, "normal", skin ? { skin, stage: 1 } : null).layers;
const lights = (layers: Record<string, string>) =>
  Object.values(layers).join("").split('class="lume"').length - 1;

beforeEach(() => RARES.forEach(([, id]) => useRedesign(id, POLISHED[id]!)));
afterEach(() => RARES.forEach(([, id]) => useRedesign(id, null)));

describe("the festival Rares", () => {
  it("are fourteen", () => expect(RARES).toHaveLength(14));

  it.each(RARES)("%s adds no light to its champion", (skin, id) => {
    for (const dir of VIEWS)
      expect(lights(drawn(id, dir, skin)), dir).toBeLessThanOrEqual(
        lights(drawn(id, dir, null)),
      );
  });

  // Its orange bands ran across the dark opening and over the eyes.
  it("keep the Pumpkin Lantern's bands on the hood, off its face", () => {
    for (const [dir, face] of [
      ["down", roundFace("front", 4.4)],
      ["left", roundFace("side", 4.4)],
    ] as const) {
      const { head } = drawn("duskveil", dir, "duskveil-pumpkin-lantern");
      // The older print's own band, laid over the whole head.
      expect(head, dir).not.toContain('d="M0 0Q100 6 200 0"');
      expect(head, dir).toMatch(/clip-rule="evenodd" d="[^"]+"/);
      expect(/clip-rule="evenodd" d="([^"]+)"/.exec(head)![1], dir).toContain(
        face,
      );
    }
  });
});
