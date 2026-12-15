import { describe, expect, it } from "vitest";
import {
  cosmeticLayer,
  cosmeticLayerKey,
  originalOf,
} from "../../apps/client/src/animation/cosmetics";

/*
 * An all-fighter Skin's restyled layers are made ahead, while the battle
 * loads (ArenaScene.restyleAhead, main.ts): that step asks which texture a
 * layer will be drawn with, and the answer must be the one cosmeticLayer
 * gives when it draws, or the copy would be made in the fight after all.
 */
describe("the texture a layer is drawn with under an all-fighter Skin", () => {
  /** A scene whose textures are a set of keys (no restyling is done). */
  const scene = (keys: string[]) => {
    const have = new Set(keys);
    return { textures: { exists: (key: string) => have.has(key) } } as never;
  };
  const layers = [
    "rig-voltkit-down-body",
    "rig-voltkit-left-head",
    "rig-voltkit-down-eyes",
    "rig-voltkit-up-eyes-blink",
    "rig-voltkit-down-eyes~skin",
  ];

  it("is the key cosmeticLayer draws with, for every layer and Skin", () => {
    for (const skin of [
      "galaxy-colours",
      "winter-colours",
      "retro-colours",
      "cragbound",
      "cragstone",
    ] as const)
      for (const layer of layers) {
        const key = cosmeticLayerKey(layer, skin);
        // With the copy already made, drawing makes nothing and uses it.
        expect(cosmeticLayer(scene([layer, key]), layer, skin), key).toBe(key);
        expect(originalOf(key)).toBe(layer);
      }
  });

  it("leaves faces as drawn, but under Cragbound", () => {
    expect(cosmeticLayerKey("rig-voltkit-down-eyes", "galaxy-colours")).toBe(
      "rig-voltkit-down-eyes",
    );
    expect(cosmeticLayerKey("rig-voltkit-down-eyes", "cragbound")).toBe(
      "cragbound:rig-voltkit-down-eyes",
    );
    expect(cosmeticLayerKey("rig-voltkit-down-body", "galaxy-colours")).toBe(
      "galaxy-colours:rig-voltkit-down-body",
    );
  });

  it("is the layer's own with no Skin, or one this game doesn't know", () => {
    expect(cosmeticLayerKey("rig-voltkit-down-body", null)).toBe(
      "rig-voltkit-down-body",
    );
    expect(cosmeticLayerKey("rig-voltkit-down-body", "no-such-skin")).toBe(
      "rig-voltkit-down-body",
    );
    // A restyled key asked again is read as its layer.
    expect(
      cosmeticLayerKey(
        "galaxy-colours:rig-voltkit-down-body",
        "winter-colours",
      ),
    ).toBe("winter-colours:rig-voltkit-down-body");
  });
});
