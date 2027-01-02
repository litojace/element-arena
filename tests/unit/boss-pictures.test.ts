import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED,
  SHIPPED,
  inputsHash,
  notedHash,
} from "../../scripts/boss-redesign/picture-inputs";
import { CRAGMUFF_CROWNED } from "../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { INKPURR_POT } from "../../apps/client/src/boss-redesign/inkpurr-pot/design";
import { shippedPage } from "../../apps/client/src/boss-redesign/kit/shipped";

const RUN = "npx tsx scripts/boss-redesign/pictures.ts";

describe("the redesigned bosses' pictures", () => {
  it.each(SHIPPED)("$page is of the drawing as it is now", (shipped) => {
    expect(
      notedHash(shipped),
      `${shipped.folder}/ or kit/ in boss-redesign changed since ${shipped.page} was painted: run \`${RUN} ${shipped.page}\` and commit painted/`,
    ).toBe(inputsHash(shipped));
    expect(existsSync(`${PAINTED}${shipped.page}.webp`)).toBe(true);
  });

  it("hold every piece their design draws", () => {
    const pages = [
      [CRAGMUFF_CROWNED.pictures?.raid, CRAGMUFF_CROWNED.pieces("raid")],
      [
        CRAGMUFF_CROWNED.pictures?.ascendant,
        CRAGMUFF_CROWNED.pieces("ascendant"),
      ],
      [CRAGMUFF_CROWNED.pictures?.story, CRAGMUFF_CROWNED.pieces("story")],
      [INKPURR_POT.picture, INKPURR_POT.pieces()],
    ] as const;
    for (const [picture, pieces] of pages)
      expect(Object.keys(picture?.frames ?? {})).toEqual(
        expect.arrayContaining(pieces.map((p) => p.name)),
      );
  });

  // Two cells of a see-through piece darken the floor twice where they meet.
  it.each(SHIPPED)("$page keeps its shadows in one cell each", ({ page }) => {
    const cut = Object.keys(shippedPage(page)!.splits);
    expect(
      cut.filter((name) => /^(castShadow|deep_|ground_|shade)/.test(name)),
    ).toEqual([]);
  });

  it.each(SHIPPED)(
    "$page shows no seam where a piece's cells meet",
    ({ page }) => {
      const { frames, splits } = shippedPage(page)!,
        // Where a cell lies on its piece, in page pixels.
        spanOf = (name: string) => {
          const { q, ox, oy, w, h } = frames[name];
          return { x: -ox * q, y: -oy * q, w, h };
        },
        // How far two cells are apart along a side (under 0: they overlap).
        gap = (a: number, wide: number, b: number, other: number) =>
          Math.max(b - a - wide, a - b - other);
      const touching = Object.entries(splits).flatMap(([first, rest]) => {
        const cells = [first, ...rest];
        return cells.flatMap((one, i) =>
          cells.slice(i + 1).filter((other) => {
            const [a, b] = [spanOf(one), spanOf(other)],
              across = gap(a.x, a.w, b.x, b.w),
              down = gap(a.y, a.h, b.y, b.h);
            return Math.abs(Math.max(across, down)) < 0.05;
          }),
        );
      });
      expect(
        touching,
        "cells that only touch: see LAP in kit/atlas.ts",
      ).toEqual([]);
    },
  );

  it("are none for a page nobody painted", () => {
    expect(shippedPage("cragmuff-z")).toBeUndefined();
  });
});
