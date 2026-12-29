import { describe, expect, it } from "vitest";
import { drawingOf } from "../../scripts/series/engine/drawn-on";
import { partsInLook } from "../../scripts/series/engine/looks";
import {
  clipsItsShade,
  joinsTheBack,
  piecesOf,
} from "../../scripts/series/engine/tail-pieces";

const LENGTH = ["fill", "shade", "outline"],
  FLAME = ["flame", "its heart"];

describe("the pieces of a film's tail from behind", () => {
  it("keep the flame at the tip where a coat lies over the root", () => {
    const joins = joinsTheBack("pyranda", "up", {
      skin: "pyranda-rainy-day",
    });
    expect(piecesOf([...LENGTH, ...FLAME], 1, joins)).toEqual({
      ...{ under: [], length: LENGTH, over: [] },
      atTip: FLAME,
    });
  });
  it("have the shade and the two edges on a bare back", () => {
    const edges = ["left edge", "right edge"];
    expect(
      piecesOf(
        ["shadow", ...LENGTH, ...edges, ...FLAME],
        2,
        joinsTheBack("pyranda", "up"),
      ),
    ).toEqual({
      ...{ under: ["shadow"], length: LENGTH, over: edges },
      atTip: FLAME,
    });
  });
  it("join nothing from the front or the side", () => {
    expect(joinsTheBack("voltkit", "down")).toBe(false);
    expect(joinsTheBack("voltkit", "left")).toBe(false);
  });
  it("find one shaded shape in the game's tail under a raincoat", () => {
    for (const id of ["pyranda", "voltkit"] as const) {
      const tail = partsInLook(id, { skin: `${id}-rainy-day` }).find(
          ({ key }) => key === `rig-${id}-up-tail`,
        )!,
        // (Its cloth, which comes last, has clips of its own.)
        [own] = drawingOf(tail).split('<g class="skin-accessory'),
        clips = [...own!.matchAll(/<g clip-path="([^"]+)"/g)].map(
          ([, clip]) => clip!,
        );
      expect(clips.length, `${id}'s clips`).toBe(2);
      expect(clips.filter(clipsItsShade), `${id}'s shade`).toEqual([clips[1]]);
    }
  });
});
