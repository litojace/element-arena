import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  marksOn,
  takesMarks,
  type MarkView,
} from "../../apps/client/src/skins/mark-spots";
import { MARK_SPOTS } from "../../apps/client/src/skins/mark-spots.data";
import {
  isMarkPrint,
  markRules,
  marksSvg,
} from "../../apps/client/src/skins/pattern-marks";
import { PATTERN_PARTS, SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawOlder } from "./older-drawing";
import { isRedrawn } from "./redrawn-mythicals";

// The small marks of the skins' prints have a place each on the 2.0 bodies
// (docs/pattern-marks.md); tests/visual/pattern-marks.spec.ts looks at the
// finished pictures.
// A skin drawn anew as a whole costume is dressed all over and shows no print: no marks.
const champions = Object.keys(CHARACTERS) as CharacterId[];
const printed = champions.flatMap((id) =>
  Object.keys(SKIN_ART).flatMap((skin) => {
    const pattern = SKIN_ART[skin].pattern;
    return skin.startsWith(`${id}-`) &&
      pattern &&
      isMarkPrint(pattern.kind) &&
      !isRedrawn(skin)
      ? [{ id, skin, kind: pattern.kind, color: pattern.color }]
      : [];
  }),
);

describe("the marks of a skin's print", () => {
  it("were placed for every skin that has some, and for no other", () => {
    expect(Object.keys(MARK_SPOTS).sort()).toEqual(
      printed.map((p) => p.skin).sort(),
    );
  });

  it("are of their kind's sizes, on parts that take them", () => {
    for (const { id, skin, kind } of printed) {
      const { sizes, variants } = markRules(kind);
      for (const parts of Object.values(MARK_SPOTS[skin]))
        for (const [part, marks] of Object.entries(parts)) {
          expect(takesMarks(id, part as never), `${skin} ${part}`).toBe(true);
          for (let i = 0; i < marks!.length; i += 4) {
            expect(marks![i + 2]).toBeGreaterThanOrEqual(sizes[0]);
            expect(marks![i + 2]).toBeLessThanOrEqual(sizes[1]);
            expect(marks![i + 3]).toBeLessThan(variants);
          }
        }
    }
  });

  it("stay off feet and off arms that end in paws", () => {
    expect(takesMarks("voltkit", "armR")).toBe(false);
    expect(takesMarks("astrabun", "armR")).toBe(false);
    // A cotton puff is all fluff: a rune on it reads as a button.
    expect(takesMarks("astrabun", "tail")).toBe(false);
    expect(takesMarks("voltkit", "tail")).toBe(true);
    expect(takesMarks("duskveil", "armR")).toBe(true);
    for (const id of champions)
      expect([takesMarks(id, "legL"), takesMarks(id, "legR")]).toEqual([
        false,
        false,
      ]);
  });

  it("are the only ones drawn: no wallpaper of them is left", () => {
    for (const { id, skin, kind, color } of printed)
      for (const dir of ["down", "left", "up"] as MarkView[]) {
        const { layers } = creatureLayers(id, dir, "normal", { skin }, false);
        for (const part of PATTERN_PARTS) {
          const marks = marksOn(id, skin, dir, part);
          if (marks === "all") throw new Error("only the measuring floods");
          if (marks.length)
            expect(layers[part], `${skin} ${dir} ${part}`).toContain(
              marksSvg(kind, marks, color),
            );
          if (kind !== "plating")
            expect(layers[part] ?? "", `${skin} ${dir} ${part}`).not.toContain(
              `-m-${part}"`,
            );
        }
      }
  });

  it("have a dark edge if they are runes: thin lines on a pale belly", () => {
    const rune = marksSvg("runes", [[100, 100, 8, 0]], "#ffd95a");
    const [edge, line] = [...rune.matchAll(/<path [^>]*>/g)].map(([p]) => p);
    const width = (path: string) =>
      Number(/stroke-width="([\d.]+)"/.exec(path)?.[1]);
    expect(line).toContain("#ffd95a");
    expect(edge).not.toContain("#ffd95a");
    expect(width(edge) - width(line)).toBeGreaterThanOrEqual(1.4);
  });

  it("change sides with the picture when it faces right", () => {
    // Its petals are on the head: a gown covers the body.
    const left = marksOn("auralynx", "auralynx-cherry-blossom", "left", "head");
    const right = marksOn(
      "auralynx",
      "auralynx-cherry-blossom",
      "right",
      "head",
    );
    expect(left.length).toBeGreaterThan(0);
    expect((right as number[][]).map(([x]) => 200 - x)).toEqual(
      (left as number[][]).map(([x]) => expect.closeTo(x, 5)),
    );
  });
});

describe("armor plating", () => {
  // The game draws these two as tailored costumes, without a print.
  drawOlder("voltkit-arc-unit", "glacelle-cryo-unit");

  it("has no seams on paws, toes, or Glacelle's flakes in the air", () => {
    const seams = (
      id: CharacterId,
      skin: string,
      part: "legL" | "armR" | "wings",
    ) =>
      creatureLayers(id, "down", "normal", { skin }, false).layers[
        part
      ].includes("M0 12H200");
    expect(seams("voltkit", "voltkit-arc-unit", "legL")).toBe(false);
    expect(seams("voltkit", "voltkit-arc-unit", "armR")).toBe(false);
    expect(seams("voltkit", "voltkit-arc-unit", "wings")).toBe(true);
    const air = creatureLayers(
      "glacelle",
      "down",
      "normal",
      { skin: "glacelle-cryo-unit" },
      false,
    ).layers.wings;
    expect(air).toContain('data-air="1"');
    expect(air.match(/<mask[\s\S]*?<\/mask>/)?.[0] ?? "").not.toContain(
      "data-air",
    );
  });
});
