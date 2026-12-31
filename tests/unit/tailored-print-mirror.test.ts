import { afterEach, describe, expect, it } from "vitest";
import { isMirrorOf } from "../../apps/client/src/animation/mirrored-art";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { offerTailored } from "../../apps/client/src/skins/tailored/preview";
import { RARE_GARDEN } from "../../apps/client/src/skins/tailored/rare-garden";
import type { CharacterId } from "@arena/shared";

// A skin's print (a koi's patches, a moth's bands) that stays under a tailored
// costume turns over with it, so its right view borrows the left's pictures.
const PRINTED = Object.keys(RARE_GARDEN)
  .filter((skin) => SKIN_ART[skin]!.pattern)
  .map((skin) => [skin, skin.split("-")[0] as CharacterId] as const);

describe.each(PRINTED)("%s", (skin, id) => {
  afterEach(() => useRedesign(id, null));
  it("wears its print turned over from the right", () => {
    offerTailored(skin, RARE_GARDEN[skin]!);
    useRedesign(id, POLISHED[id]!);
    const drawn = (dir: "left" | "right") =>
      creatureSvgRenderer(id, dir, "normal", { skin, stage: 1 })!;
    const [left, right] = [drawn("left"), drawn("right")];
    for (const part of ["head", "body", "tail", "wings", "ears"] as const)
      expect(
        !left(part) || isMirrorOf(right(part), left(part), "right", "left"),
        part,
      ).toBe(true);
  });
});
