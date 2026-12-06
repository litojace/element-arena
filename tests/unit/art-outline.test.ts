import { describe, expect, it } from "vitest";
import {
  CHAMPION_LINE_MAX,
  OUTLINE_WEIGHT,
  PET_LINE_MAX,
  outlined,
} from "../../apps/client/src/art-outline";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { petSvg } from "../../apps/client/src/pets/pet-art";
import { PET_SKINS } from "../../packages/shared/src/pets";

const widths = (svg: string) =>
  [...svg.matchAll(/stroke-width="([^"]+)"/g)].map((m) => Number(m[1]));

describe("art line weight (owner, 6 Dec: 0.8)", () => {
  it("is 0.8 of the drawn weight", () => {
    expect(OUTLINE_WEIGHT).toBe(0.8);
  });

  it("thins lines and keeps shapes drawn with a stroke", () => {
    const svg =
      '<g stroke="#000" stroke-width="2.1"><path d="M0 0L9 9" stroke-width="1.5"/><path d="M1 1L5 5" stroke-width="4.2"/></g>';
    expect(widths(outlined(svg, 3))).toEqual([1.68, 1.2, 4.2]);
  });

  it("thins only the dark edge of a double stroke", () => {
    const stem =
      '<path d="M5 5Q9 1 9 9" stroke="#123" stroke-width="3.4"/><path d="M5 5Q9 1 9 9" stroke="#3a6" stroke-width="2"/>';
    // The inner keeps its 2; the 0.7 edge on each side becomes 0.56.
    expect(widths(outlined(stem, 2))).toEqual([3.12, 2]);
    // A thin highlight along a band is two lines, not an edge and a fill.
    const band =
      '<path d="M0 0H9" stroke="#123" stroke-width="3.4"/><path d="M0 0H9" stroke="#fff" stroke-width=".5"/>';
    expect(widths(outlined(band, 3))).toEqual([3.4, 0.4]);
    // Paths along different lines are judged on their own.
    const apart =
      '<path d="M0 0H9" stroke-width="2"/><path d="M0 1H9" stroke-width="1"/>';
    expect(widths(outlined(apart, 3))).toEqual([1.6, 0.8]);
  });

  it("draws every champion's outline at the weight", () => {
    const svg = creatureSvg("voltkit", "down");
    expect(svg).toContain(
      `stroke-width="${+(2.1 * OUTLINE_WEIGHT).toFixed(2)}"`,
    );
    expect(svg).not.toContain('stroke-width="2.1"');
    // Coilemur's striped tail: 17.5 wide inside a 22 edge, now 21.1.
    const tail = creatureSvg("coilemur", "down");
    expect(tail).toContain('stroke-width="21.1"');
    expect(tail).toContain('stroke-width="17.5"');
    expect(
      Math.max(...widths(svg).filter((w) => w <= CHAMPION_LINE_MAX)),
    ).toBeLessThanOrEqual(CHAMPION_LINE_MAX * OUTLINE_WEIGHT);
  });

  it("draws every pet's outline at the weight", () => {
    for (const species of ["sproutling", "quillpup", "shellkin"]) {
      const skin = PET_SKINS.find((s) => s.species === species)!;
      const svg = petSvg(skin, { scope: "t" });
      expect(svg, species).toContain(
        `stroke-width="${PET_LINE_MAX * OUTLINE_WEIGHT}"`,
      );
    }
  });
});
