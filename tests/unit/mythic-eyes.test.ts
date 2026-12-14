import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { VOID_KNIGHTS } from "../../apps/client/src/skins/mythic-art";
import { GLAZE } from "../../apps/client/src/skins/goldmend-look";
import {
  SET_EYES,
  mythicEyeInk,
} from "../../apps/client/src/skins/mythic-eyes";

/**
 * A Mythical's eyes (skins/mythic-eyes.ts): every Mythical skin takes its
 * set's finish from the set's data (the rim's widths and colours), on open
 * eyes only, and a view from behind draws none; no other skin gets one.
 */
const mythicals = Object.entries(SKIN_ART).filter(
  ([, art]) => art.mythic || art.goldmend,
);
const championOf = (skin: string) => skin.split("-")[0] as CharacterId;
/** The rim's dark edge as the set's data draws it. */
const rimOf = (skin: string) => {
  const art = SKIN_ART[skin];
  return art.mythic
    ? `stroke="#12061a" stroke-width="${SET_EYES.void.rim[0]}"`
    : `stroke="${GLAZE.giltDark}" stroke-width="${SET_EYES.goldmend.rim[0]}"`;
};
const trimOf = (skin: string) => {
  const art = SKIN_ART[skin];
  return art.mythic ? VOID_KNIGHTS[art.mythic].rune : GLAZE.gilt;
};
const eyes = (
  skin: string,
  dir: "down" | "left" | "up",
  stage: number,
  mood: "normal" | "happy" = "normal",
) => creatureLayers(championOf(skin), dir, mood, { skin, stage }).layers.eyes;

describe("Mythical eyes", () => {
  it("covers both sets on all 18 champions", () => {
    expect(mythicals.filter(([, a]) => a.mythic)).toHaveLength(18);
    expect(mythicals.filter(([, a]) => a.goldmend)).toHaveLength(18);
  });

  it("gives every Mythical its set's ink, and no other skin any", () => {
    for (const [skin, art] of Object.entries(SKIN_ART)) {
      const ink = mythicEyeInk(championOf(skin), art, 1);
      if (art.mythic) expect(ink?.set, skin).toBe("void");
      else if (art.goldmend) expect(ink?.set, skin).toBe("goldmend");
      else expect(ink, skin).toBeNull();
    }
  });

  it("rims each open eye from its set's data, front and side", () => {
    for (const [skin] of mythicals) {
      // Sunbara's eyes are closed in bliss: nothing until Stage III.
      if (championOf(skin) === "sunbara") continue;
      // Wombolder's beads take a lit dot in the trim, not a rim.
      const mark =
        championOf(skin) === "wombolder"
          ? `fill="${trimOf(skin)}"`
          : rimOf(skin);
      for (const dir of ["down", "left"] as const)
        expect(eyes(skin, dir, 1), `${skin} ${dir}`).toContain(mark);
    }
  });

  it("blends the iris into gold for Goldmend only (two-tone)", () => {
    for (const [skin, art] of mythicals) {
      if (championOf(skin) === "sunbara" || championOf(skin) === "wombolder")
        continue;
      const blend = `fill="${GLAZE.amber}" opacity=`;
      if (art.goldmend) expect(eyes(skin, "down", 1), skin).toContain(blend);
      else expect(eyes(skin, "down", 1), skin).not.toContain(blend);
    }
  });

  it("twinkles at Stage III only, on every champion", () => {
    for (const [skin] of mythicals) {
      const trim = `fill="${trimOf(skin)}" stroke="none"`;
      expect(eyes(skin, "down", 3), skin).toContain(trim);
      if (championOf(skin) === "sunbara")
        expect(eyes(skin, "down", 1), skin).not.toContain(trim);
    }
  });

  it("draws no finish from behind or on a mood's shapes", () => {
    for (const [skin] of mythicals) {
      for (const stage of [1, 2, 3])
        expect(eyes(skin, "up", stage), `${skin} ${stage}`).toBe("");
      expect(eyes(skin, "down", 3, "happy"), skin).not.toContain(rimOf(skin));
    }
  });
});
