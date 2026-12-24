import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHAMPION_LINE_MAX,
  OUTLINE_WEIGHT,
  PET_LINE_MAX,
  outlined,
} from "../../apps/client/src/art-outline";
import {
  creatureLayers,
  creatureSvg,
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import { petSvg } from "../../apps/client/src/pets/pet-art";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { heroPreviewSvg } from "../../apps/client/src/skins/hero-fashion-preview";
import { drawClassic, drawInUse } from "./classic-cast";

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
    expect(
      Math.max(...widths(svg).filter((w) => w <= CHAMPION_LINE_MAX)),
    ).toBeLessThanOrEqual(CHAMPION_LINE_MAX * OUTLINE_WEIGHT);
  });

  it("thins the edge of a wide stroke, not the stroke: a striped tail", () => {
    // Version 1's Coilemur: 17.5 wide inside a 22 edge, drawn at 21.1.
    drawClassic(["coilemur"]);
    const tail = creatureSvg("coilemur", "down");
    drawInUse();
    expect(tail).toContain('stroke-width="21.1"');
    expect(tail).toContain('stroke-width="17.5"');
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

  // New art keeps this weight without anyone remembering it
  // (docs/art-line-weight.md): every champion, skin and pet picture the
  // game makes is checked for an outline left at its full width.
  /** Stroke widths at `width` that are not one of a double stroke's paths. */
  const fullWidth = (svg: string, width: string) => {
    const tags = [...svg.matchAll(/<[a-zA-Z][^>]*>/g)];
    const d = (i: number) => /\sd="([^"]+)"/.exec(tags[i]?.[0] ?? "")?.[1];
    const touching = (a: number, b: number) =>
      tags[a] &&
      tags[b] &&
      tags[a].index! + tags[a][0].length === tags[b].index;
    return tags.filter(
      (t, i) =>
        t[0].includes(`stroke-width="${width}"`) &&
        !(
          d(i) &&
          ((touching(i - 1, i) && d(i - 1) === d(i)) ||
            (touching(i, i + 1) && d(i + 1) === d(i)))
        ),
    ).length;
  };

  it("leaves no champion or skin outline at its full width, in any view", () => {
    const left: string[] = [];
    for (const id of FIGHTER_IDS)
      for (const dir of ["down", "left", "right", "up"] as const)
        for (const skin of [
          null,
          ...CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => s.id),
        ]) {
          const svg = creatureSvg(
            id,
            dir,
            undefined,
            undefined,
            "normal",
            skin ? { skin, stage: 1 } : null,
          );
          if (fullWidth(svg, "2.1") || !svg.includes('stroke-width="1.68"'))
            left.push(`${skin ?? id} ${dir}`);
        }
    for (const id of FIGHTER_IDS)
      if (fullWidth(heroPreviewSvg(id, "down"), "2.1"))
        left.push(`${id} Vanguard review`);
    expect(left).toEqual([]);
  });

  it("draws every champion and skin part through the outline", () => {
    // Clip and gradient ids count up with each drawing: compare without them.
    const same = (s: string) => s.replace(/(id="|#)[\w-]+/g, "$1·");
    const missed: string[] = [];
    for (const id of FIGHTER_IDS)
      for (const skin of [
        null,
        ...CHAMPION_SKINS.filter((s) => s.champion === id).map((s) => s.id),
      ])
        for (const dir of ["down", "up"] as const) {
          const look = skin ? { skin, stage: 1 } : null;
          const raw = creatureLayers(id, dir, "normal", look).layers;
          const render = creatureSvgRenderer(id, dir, "normal", look);
          for (const [part, svg] of Object.entries(raw))
            if (
              svg &&
              !same(render(part as CreaturePart)).includes(
                same(outlined(svg, CHAMPION_LINE_MAX)),
              )
            )
              missed.push(`${skin ?? id} ${dir} ${part}`);
        }
    expect(missed).toEqual([]);
  });

  it("leaves no pet outline at its full width, in any view", () => {
    const left: string[] = [];
    for (const skin of PET_SKINS)
      for (const view of [
        "front",
        "front3q",
        "side",
        "back3q",
        "back",
      ] as const)
        if (fullWidth(petSvg(skin, { scope: "t", view }), "2"))
          left.push(`${skin.id} ${view}`);
    expect(left).toEqual([]);
  });

  it("builds champion pictures only through the shared outline", () => {
    // creatureLayers gives the parts at their drawn widths: a picture made
    // from them elsewhere must pass them through outlined (art-outline.ts).
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (p.endsWith(".ts")) files.push(p);
      }
    };
    walk("apps/client/src");
    const bypass = files.filter((p) => {
      const src = readFileSync(p, "utf8");
      return (
        !p.endsWith("creature-design.ts") &&
        /creatureLayers\(/.test(src) &&
        !/\boutlined\(/.test(src)
      );
    });
    expect(bypass).toEqual([]);
    // 0.8 is never baked into a drawing by hand: the outline stays 2.1 in
    // the art and the weight lives in one place.
    const baked = files.filter(
      (p) =>
        !p.endsWith("art-outline.ts") &&
        /stroke-width="1\.68"/.test(readFileSync(p, "utf8")),
    );
    expect(baked).toEqual([]);
  });
});
