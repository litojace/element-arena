import { describe, expect, it } from "vitest";
import {
  artOrigins,
  artWidths,
  rigAssets,
  rigKey,
} from "../../apps/client/src/animation/assets";
import { ownPart, partsInLook } from "../../scripts/series/engine/looks";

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
  it("keeps its size when somebody reads the champion's own drawing", () => {
    // (Mossloth's sprig is laid on its own moss: its body then sat too high.)
    const BODY = rigKey("mossloth", "left", "body");
    partsInLook("mossloth", { skin: "mossloth-rainy-day", stage: 1 });
    const [wide, origin] = [artWidths.get(BODY), artOrigins.get(BODY)];
    const own = ownPart("mossloth", BODY);
    // (Its coat needs more room than its bare body: else this tells nothing.)
    expect(own.width).toBeLessThan(wide!);
    expect(artWidths.get(BODY)).toBe(wide);
    expect(artOrigins.get(BODY)).toEqual(origin);
  });
  it("leaves the champion's own sizes to whoever draws it afterwards", () => {
    // (The game keeps a set it has made, and notes its sizes only then.)
    const BODY = rigKey("cindrake", "left", "body");
    ownPart("cindrake", BODY);
    const body = partsInLook("cindrake").find(({ key }) => key === BODY)!;
    expect(artWidths.get(BODY)).toBe(body.width);
  });
  it("says which drawing the game does not have", () => {
    expect(() => ownPart("mossloth", "rig-mossloth-left-hoof")).toThrow(
      /mossloth.*rig-mossloth-left-hoof/,
    );
  });
});
