import { describe, expect, it } from "vitest";
import {
  HASHES,
  LAND_OF,
  layersOf,
  madeWith,
  modelFiles,
  modelHash,
} from "../../scripts/trail-blender/inputs";
import { layoutOf } from "../../scripts/trail-blender/layout";
import { MODELED } from "../../apps/client/src/story/world/trail/paint/build";
import cut from "../../apps/client/src/story/world/trail/painted/pieces.json";
import {
  layerMarkup,
  trailPictureUrls,
} from "../../apps/client/src/story/world/trail/trail-pictures";

// Lands modeled and lit in Blender (docs/story-trail.md, "Modeled in
// Blender"), shipped as pictures cut into pieces.
const PIECES: Record<
  string,
  {
    aspect: number;
    pieces: {
      file: string;
      left: number;
      top: number;
      width: number;
      height: number;
    }[];
  }
> = cut;

describe("the trails modeled in Blender", () => {
  it("are the chapters the canvas painter leaves out", () => {
    expect(Object.keys(LAND_OF)).toEqual([...MODELED]);
    expect(Object.keys(madeWith())).toEqual([...MODELED]);
  });

  it("are made again when a script of another land they borrow changes", () => {
    const files = modelFiles("finale");
    for (const borrowed of ["vale/far.py", "vale/coliseum.py"])
      expect(files).toContain(`scripts/trail-blender/${borrowed}`);
    // Not a land it takes nothing from.
    expect(files.filter((f) => f.includes("/peaks/"))).toEqual([]);
  });

  describe.each([...MODELED])("chapter %s", (chapter) => {
    it("shows its scripts and layout as they are now", () => {
      expect(
        madeWith()[chapter],
        `A script of scripts/trail-blender, or chapter ${chapter}'s layout, changed: run \`npx tsx scripts/trail-blender/make.mts ${chapter}\` (its header says what it needs) and commit story/world/trail/painted/ (${HASHES})`,
      ).toBe(modelHash(chapter));
    });

    it.each(layersOf(chapter))(
      "covers its whole %s layer, each piece running under the next",
      (layer) => {
        const { aspect, pieces } = PIECES[`trail-${chapter}-${layer}`];
        const { width, farWidth, height } = layoutOf(chapter);
        const wide = layer.startsWith("far") ? farWidth : width;
        expect(aspect).toBeCloseTo(wide / height, 3);
        expect(pieces[0].left).toBe(0);
        const last = pieces.at(-1)!;
        expect(last.left + last.width).toBeCloseTo(100, 2);
        for (const [i, piece] of pieces.slice(1).entries()) {
          const end = pieces[i].left + pieces[i].width;
          expect(end, `piece ${i} ends short`).toBeGreaterThan(piece.left);
          expect(end - piece.left).toBeLessThan(0.5);
        }
        // The ground reaches the picture's foot, the sky its top.
        for (const { top, height } of pieces)
          expect(layer.startsWith("far") ? top : top + height).toBeCloseTo(
            layer.startsWith("far") ? 0 : 100,
            2,
          );
      },
    );

    it("puts every piece at its place in the markup", () => {
      const picture = trailPictureUrls(chapter, true)!.ground;
      const html = layerMarkup("wt-ground-pic", picture);
      const { pieces } = PIECES[`trail-${chapter}-ground`];
      expect(html.match(/<img class="wt-piece"/g)).toHaveLength(pieces.length);
      for (const { file, left } of pieces) {
        expect(html).toContain(file);
        expect(html).toContain(`left:${left}%`);
      }
    });
  });
});
