import { describe, expect, it } from "vitest";
import {
  artWidths,
  rigAssets,
  rigKey,
} from "../../apps/client/src/animation/assets";
import { partsInLook } from "../../scripts/series/engine/looks";

const RAIN = { skin: "pyranda-rainy-day", stage: 1 } as const;

describe("a film's cast in costume", () => {
  it("draws who wears nothing exactly as before", () => {
    expect(partsInLook("pyranda")).toBe(rigAssets("pyranda", null));
  });
  it("goes by the champion's plain names, a head of its own on each side", () => {
    const own = rigKey("pyranda", "right", "head"),
      parts = partsInLook("pyranda", RAIN);
    expect(parts.filter(({ key }) => key.includes(RAIN.skin))).toEqual([]);
    const head = parts.find(({ key }) => key === own);
    expect(head, "the right side has no head of its own").toBeDefined();
    expect(head!.url).not.toBe(
      rigAssets("pyranda", null).find(({ key }) => key === own)?.url,
    );
  });
  it("notes each picture's size under its plain name", () => {
    // (Without it the rig drew a dressed head ten times too big.)
    for (const { key, width } of partsInLook("pyranda", RAIN))
      expect(artWidths.get(key), key).toBe(width);
  });
  it("says so when the game has no such look", () => {
    expect(() => partsInLook("pyranda", { skin: "no-such-coat" })).toThrow(
      /pyranda.*no-such-coat/,
    );
  });
});
