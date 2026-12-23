import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  IRIS_MIN_CONTRAST,
  contrast,
  eyeDepthFor,
  irisColour,
  irisDepthSvg,
} from "../../apps/client/src/skins/eye-depth";

/**
 * Eyes that keep their detail, with depth by rank (skins/eye-depth.ts,
 * owner's pick "B", 15 Dec): the iris always reads against the pupil's ink,
 * and a rarer skin's iris gets more depth.
 */
const INK = "#1b1636";
const champions = [
  ...new Set(CHAMPION_SKINS.map((s) => s.champion)),
] as CharacterId[];
/** The fill drawn right after an eye's ink outline: the iris. */
const IRIS = new RegExp(
  `fill="${INK}"[^>]*/><ellipse [^>]*fill="(#[0-9a-f]{6})"`,
  "gi",
);
const irises = (id: CharacterId, dir: "down" | "left", skin?: string) =>
  [
    ...creatureLayers(
      id,
      dir,
      "normal",
      skin ? { skin } : null,
    ).layers.eyes.matchAll(IRIS),
  ].map((m) => m[1]!);

describe("eye depth", () => {
  it("draws every iris so it reads against the pupil's ink", () => {
    const dull: string[] = [];
    for (const id of champions)
      for (const skin of [
        undefined,
        ...CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => s.id),
      ])
        for (const dir of ["down", "left"] as const)
          for (const c of irises(id, dir, skin))
            if (contrast(c, INK) < IRIS_MIN_CONTRAST)
              dull.push(`${skin ?? id} ${dir} ${c}`);
    expect(dull).toEqual([]);
  });

  it("lifts a dark accent off the ink (Voltkit's Astral Court)", () => {
    expect(irises("voltkit", "down", "voltkit-astral-court")).not.toContain(
      "#424cc3",
    );
    expect(contrast(irisColour("#424cc3"), INK)).toBeGreaterThanOrEqual(
      IRIS_MIN_CONTRAST,
    );
    // An iris that already reads keeps its own colour.
    expect(irisColour("#2fb7d6")).toBe("#2fb7d6");
  });

  it("gives a rarer skin more depth", () => {
    const pieces = (skin?: string) =>
      (
        irisDepthSvg(100, 100, 8, 7, "#2fb7d6", eyeDepthFor(skin)).match(
          /<(ellipse|path) /g,
        ) ?? []
      ).length;
    expect(pieces()).toBe(1);
    expect(pieces("voltkit-birthstone")).toBe(1);
    expect(pieces("voltkit-astral-court")).toBe(2);
    expect(pieces("voltkit-hero-squad")).toBe(3);
    expect(pieces("voltkit-wa-no-kokoro")).toBe(4);
    expect(pieces("voltkit-stormcrown")).toBe(4);
  });

  it("keeps a near-white iris plain, never greyed", () => {
    expect(irisDepthSvg(100, 100, 8, 7, "#ffffff", 4)).toBe("");
  });

  it("draws the depth on the champion's face, under the pupil", () => {
    const eyes = creatureLayers("voltkit", "down", "normal", {
      skin: "voltkit-hero-squad",
    }).layers.eyes;
    expect(eyes).toContain('stroke-width="1.4"');
  });
});
