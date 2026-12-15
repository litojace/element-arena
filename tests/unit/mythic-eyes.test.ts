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
/** The arc of light under the iris, as the set's data draws it. */
const arcOf = (skin: string) => {
  const art = SKIN_ART[skin];
  const set = art.mythic ? SET_EYES.void : SET_EYES.goldmend;
  return `stroke="${trimOf(skin)}" stroke-width="${set.arc}" stroke-linecap="round"`;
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
      const ink = mythicEyeInk(championOf(skin), art);
      if (art.mythic) expect(ink?.set, skin).toBe("void");
      else if (art.goldmend) expect(ink?.set, skin).toBe("goldmend");
      else expect(ink, skin).toBeNull();
    }
  });

  it("lights each open eye from its set's data, front and side", () => {
    for (const [skin] of mythicals) {
      // Sunbara's eyes are closed in bliss: nothing until Stage III.
      if (championOf(skin) === "sunbara") continue;
      // Wombolder's beads take a lit dot in the trim, not an arc.
      const mark =
        championOf(skin) === "wombolder"
          ? `fill="${trimOf(skin)}"`
          : arcOf(skin);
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

  it("never closes the arc into a ring (owner: it read as a second eye)", () => {
    for (const [skin] of mythicals)
      expect(eyes(skin, "down", 1), skin).not.toMatch(
        new RegExp(`<ellipse[^>]*stroke="${trimOf(skin)}"`),
      );
  });

  it("edges a Void Knight's arc in dark where its rune is the iris's colour", () => {
    const EDGE = 'stroke="#1b1636"';
    // Stormcrown's rune is Voltkit's iris; Goldmend's gilt draws no edge.
    expect(eyes("voltkit-stormcrown", "down", 1)).toContain(EDGE);
    expect(eyes("voltkit-stormcrown", "left", 1)).toContain(EDGE);
    expect(SET_EYES.void.edgeWhenClose).toBe(true);
    expect(SET_EYES.goldmend.edgeWhenClose).toBeUndefined();
  });

  it("looks the same at every Awakening stage", () => {
    for (const [skin] of mythicals)
      for (const dir of ["down", "left"] as const) {
        const first = eyes(skin, dir, 1);
        expect(eyes(skin, dir, 2), `${skin} ${dir} II`).toBe(first);
        expect(eyes(skin, dir, 3), `${skin} ${dir} III`).toBe(first);
      }
  });

  it("draws no finish from behind or on a mood's shapes", () => {
    for (const [skin] of mythicals) {
      for (const stage of [1, 2, 3])
        expect(eyes(skin, "up", stage), `${skin} ${stage}`).toBe("");
      expect(eyes(skin, "down", 1, "happy"), skin).not.toContain(arcOf(skin));
    }
  });
});

/**
 * A white four-point star: the shape `sparkle` (creature-design.ts) and the
 * finish's `star` draw, four curves round a point, filled white.
 */
const WHITE_STAR =
  /<path d="M[-\d. ]+(?:Q[-\d. ]+){4}Z" fill="#(?:ffffff|fff)" stroke="none"\/>/g;

describe("One white star per eye (owner, 14 Dec: never two stacked)", () => {
  it("draws exactly one white star in each open Mythical eye, front and side", () => {
    for (const [skin] of mythicals) {
      // Sunbara's eyes are closed in bliss: no catchlight at all.
      if (championOf(skin) === "sunbara") continue;
      for (const [dir, count] of [
        ["down", 2],
        ["left", 1],
      ] as const)
        for (const stage of [1, 3])
          expect(
            eyes(skin, dir, stage).match(WHITE_STAR)?.length ?? 0,
            `${skin} ${dir} stage ${stage}`,
          ).toBe(count);
    }
  });

  it("keeps a champion's own star catchlights when no finish is worn", () => {
    const own = creatureLayers("voltkit", "down", "normal").layers.eyes;
    expect(own.match(WHITE_STAR)?.length).toBe(4);
  });
});
