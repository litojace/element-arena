import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PAINTED,
  SHIPPED,
  inputsHash,
  notedHash,
} from "../../scripts/boss-redesign/picture-inputs";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import { INKPURR_A } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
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
      [CRAGMUFF_A.pictures?.raid, CRAGMUFF_A.pieces("raid")],
      [CRAGMUFF_A.pictures?.ascendant, CRAGMUFF_A.pieces("ascendant")],
      [INKPURR_A.picture, INKPURR_A.pieces()],
    ] as const;
    for (const [picture, pieces] of pages)
      expect(Object.keys(picture?.frames ?? {})).toEqual(
        expect.arrayContaining(pieces.map((p) => p.name)),
      );
  });

  it("are none for a page nobody painted", () => {
    expect(shippedPage("cragmuff-z")).toBeUndefined();
  });
});
