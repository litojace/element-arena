import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { LEGEND_TOUCH } from "../../apps/client/src/skins/legend-touch";
import {
  CLOSE_GAP,
  SET_EYES,
  colourGap,
  eyeFinish,
  legendEyeInk,
} from "../../apps/client/src/skins/mythic-eyes";

/**
 * A Legendary's eyes (skins/mythic-eyes.ts, owner's pick "L4", 14 Dec): the
 * Mythicals' arc, star and rising light a step lighter, in the collection's
 * own accent, from shared data; a thin dark edge under the arc where the
 * accent is close to the iris; never a ring, nothing from behind.
 */
const legendaries = CHAMPION_SKINS.filter((s) => s.rarity === "legendary");
const accentOf = (skin: string) => {
  const entry = legendaries.find((s) => s.id === skin)!;
  const c =
    LEGEND_TOUCH[entry.collection!]?.colors?.[0] ?? SKIN_ART[skin]?.skill;
  return `#${c!.toString(16).padStart(6, "0")}`;
};
const arcMark = (skin: string) =>
  `stroke="${accentOf(skin)}" stroke-width="${SET_EYES.legendary.arc}" stroke-linecap="round"`;
const eyes = (
  champion: CharacterId,
  skin: string,
  dir: "down" | "left" | "up",
  mood: "normal" | "happy" = "normal",
) => creatureLayers(champion, dir, mood, { skin }).layers.eyes;
const EDGE = 'stroke="#1b1636"';

describe("Legendary eyes", () => {
  it("covers 9 collections on all 18 champions", () => {
    expect(legendaries).toHaveLength(162);
    expect(new Set(legendaries.map((s) => s.collection)).size).toBe(9);
  });

  it("gives every Legendary its collection's accent, and no other skin any", () => {
    for (const s of CHAMPION_SKINS) {
      const ink = legendEyeInk(s.id, SKIN_ART[s.id]);
      if (s.rarity === "legendary") {
        expect(ink?.set, s.id).toBe("legendary");
        expect(ink?.trim, s.id).toBe(accentOf(s.id));
      } else expect(ink, s.id).toBeNull();
    }
  });

  it("lights each open eye with the collection's arc, front and side", () => {
    for (const s of legendaries) {
      if (s.champion === "sunbara") continue; // eyes closed: nothing
      const mark =
        s.champion === "wombolder" ? `fill="${accentOf(s.id)}"` : arcMark(s.id);
      for (const dir of ["down", "left"] as const)
        expect(eyes(s.champion, s.id, dir), `${s.id} ${dir}`).toContain(mark);
    }
  });

  it("is lighter than a Mythical's", () => {
    const L = SET_EYES.legendary;
    expect(L.arc).toBeLessThan(SET_EYES.void.arc);
    expect(L.arcFade ?? 1).toBeLessThan(1);
    // Its star is three quarters of a Mythical's.
    expect(L.star ?? 1).toBeLessThan(1);
    // Its brightest arc is fainter than a Mythical's brightest (.9).
    const svg = eyes("terradon", "terradon-hon-viet", "down");
    const opacities = [
      ...svg.matchAll(/stroke-linecap="round" opacity="([\d.]+)"/g),
    ].map((m) => Number(m[1]));
    expect(Math.max(...opacities)).toBeLessThan(0.9);
  });

  it("never closes the arc into a ring", () => {
    for (const s of legendaries)
      expect(eyes(s.champion, s.id, "down"), s.id).not.toMatch(
        new RegExp(`<ellipse[^>]*stroke="${accentOf(s.id)}"`),
      );
  });

  it("edges the arc in dark only where its colour is close to the iris's", () => {
    const ink = legendEyeInk(
      "coilemur-sun-dynasty",
      SKIN_ART["coilemur-sun-dynasty"],
    )!;
    const eye = {
      x: 79,
      y: 93,
      w: 11.7,
      h: 13.4,
      profile: false,
      style: "round" as const,
    };
    expect(colourGap(ink.trim, ink.trim)).toBeLessThan(CLOSE_GAP);
    expect(eyeFinish({ ...eye, ring: ink.trim }, ink)).toContain(EDGE);
    expect(eyeFinish({ ...eye, ring: "#1f6bff" }, ink)).not.toContain(EDGE);
    // Coilemur's gold eyes under Sun Dynasty's gold, as drawn.
    expect(eyes("coilemur", "coilemur-sun-dynasty", "down")).toContain(EDGE);
  });

  it("draws no finish from behind or on a mood's shapes", () => {
    for (const s of legendaries) {
      expect(eyes(s.champion, s.id, "up"), s.id).toBe("");
      expect(eyes(s.champion, s.id, "down", "happy"), s.id).not.toContain(
        arcMark(s.id),
      );
    }
  });

  it("draws exactly one white star in each open eye, front and side", () => {
    const WHITE_STAR =
      /<path d="M[-\d. ]+(?:Q[-\d. ]+){4}Z" fill="#(?:ffffff|fff)" stroke="none"\/>/g;
    for (const s of legendaries) {
      if (s.champion === "sunbara") continue; // eyes closed: no catchlight
      for (const [dir, count] of [
        ["down", 2],
        ["left", 1],
      ] as const)
        expect(
          eyes(s.champion, s.id, dir).match(WHITE_STAR)?.length ?? 0,
          `${s.id} ${dir}`,
        ).toBe(count);
    }
  });
});
