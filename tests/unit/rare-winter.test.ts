import type { CharacterId } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureLayers } from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored/index";
import { RARE_WINTER } from "../../apps/client/src/skins/tailored/rare-winter/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

// The 9 single Rares of the winter set: one garment, one accessory, no light
// of their own.
const RARES = Object.keys(RARE_WINTER).map(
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

describe("the winter Rares", () => {
  it("are the winter set's nine Rares", () =>
    expect(RARES.map(([skin]) => skin).sort()).toEqual(
      CHAMPION_SKINS.filter(
        (s) => s.collection === "winter" && s.rarity === "rare",
      )
        .map((s) => s.id)
        .sort(),
    ));

  it.each(RARES)("%s adds no light to its champion", (skin, id) => {
    for (const dir of VIEWS)
      expect(lights(drawn(id, dir, skin)), dir).toBeLessThanOrEqual(
        lights(drawn(id, dir, null)),
      );
  });

  // The rig turns Terradon's shoulder layer with its near arm: a scarf there
  // swung across its chest in the ultimate.
  it("keeps Terradon's scarf off the layer that rides on its arm", () => {
    for (const dir of ["down", "left", "right"] as const)
      expect(drawn("terradon", dir, "terradon-snowball").shoulder, dir).toBe(
        "",
      );
  });
});
