import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  creatureSvg,
} from "../../apps/client/src/creature-design";
import {
  COMMON_MARK_SKINS,
  commonMarks,
  type CommonMarks,
} from "../../apps/client/src/skins/common-marks";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { contrast } from "../../apps/client/src/skins/eye-depth";

/**
 * A Common's marks (skins/common-marks.ts): only Commons have one, each one
 * reaches the drawing, and the champion's own look never carries it.
 */
const VIEWS = ["down", "left", "up"] as const;
const skinOf = (id: string) => CHAMPION_SKINS.find((s) => s.id === id)!;
const drawn = (champion: CharacterId, skin?: string) =>
  VIEWS.map((dir) =>
    creatureSvg(champion, dir, undefined, undefined, "normal", { skin, stage: 1 }),
  );
/** Every color written in a mark, however deep it sits. */
const colorsOf = (marks: CommonMarks) =>
  JSON.stringify(marks).match(/#[0-9a-f]{6}/g) ?? [];

describe("a Common's marks", () => {
  it("belong to Commons only", () => {
    expect(
      COMMON_MARK_SKINS.filter((id) => skinOf(id)?.rarity !== "common"),
    ).toEqual([]);
  });

  it("each color reaches the picture", () => {
    const lost: string[] = [];
    for (const id of COMMON_MARK_SKINS) {
      const views = drawn(skinOf(id).champion, id).join("").toLowerCase();
      for (const color of colorsOf(commonMarks(id)))
        if (!views.includes(color)) lost.push(`${id} ${color}`);
    }
    expect(lost).toEqual([]);
  });

  it("the champion's own look has none", () => {
    expect(commonMarks(null)).toEqual({});
    expect(commonMarks("sunbara")).toEqual({});
  });

  it("gives Granite and Sandstone their stone from every side", () => {
    const shapes = (skin: string) =>
      drawn("terradon", skin).map(
        (svg) => svg.match(/<path|<ellipse|<circle/g)!.length,
      );
    const plain = shapes("terradon-mossy");
    for (const skin of ["terradon-granite", "terradon-sandstone"])
      shapes(skin).forEach((n, view) =>
        expect(n, `${skin} ${VIEWS[view]}`).toBeGreaterThan(plain[view]!),
      );
  });

  it("keeps Nightfall's gold star apart from its iris", () => {
    const { eyes } = creatureLayers("astrabun", "left", "normal", {
      skin: "astrabun-nightfall",
    }).layers;
    const { accent } = SKIN_ART["astrabun-nightfall"]!.palette;
    expect(eyes).toContain(`fill="${accent}"`);
    const star = eyes.match(/<path [^>]*fill="(#[0-9a-f]{6})" stroke="none"/)!;
    expect(contrast(accent, star[1]!)).toBeGreaterThan(2.5);
  });
});
