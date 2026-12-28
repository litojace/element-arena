// The Keepers the comic stickers show, in the design the game draws them in: one
// hash each, over the files that paint the design (scripts/boss-redesign/)
// and where the fight's code puts its pieces in the stickers' poses
// (keeperPlacements, story/stickers/paint/sticker-art.ts). `paint.spec.ts`
// notes them beside the pictures; tests/unit/stickers.test.ts fails for a
// Keeper redrawn since. The placements and the designs' names are made in the
// page or by vitest and handed in, as the champions' drawings are
// (champion-art.ts): the client's own code doesn't load here, without Vite.
import { createHash } from "node:crypto";
import { SHIPPED, inputsHash } from "../boss-redesign/picture-inputs";

/** The boss a Keeper is a part of, where that isn't its own name. */
const PART_OF: Record<string, string> = {
  fizz: "storm-twins",
  crackle: "storm-twins",
};

/** The design the game draws each boss in, by the boss (designNamesInUse). */
type DesignNames = Readonly<Record<string, string>>;

/** The pages of the design the game draws a Keeper's boss in, one for each look. */
export function keeperPages(keeper: string, designs: DesignNames) {
  const boss = PART_OF[keeper] ?? keeper,
    design = designs[boss],
    pages = SHIPPED.filter((s) => s.boss === boss && s.design === design);
  if (!pages.length)
    throw new Error(
      `keeper-art: no painted page for "${keeper}" in design "${design}"`,
    );
  return pages;
}
const designHash = (keeper: string, designs: DesignNames) =>
  keeperPages(keeper, designs).map(inputsHash).join();

export const keeperHashes = (
  placements: Record<string, string>,
  designs: DesignNames,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(placements)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([keeper, placed]) => [
        keeper,
        createHash("sha256")
          .update(`${designHash(keeper, designs)}\0${placed}`)
          .digest("hex"),
      ]),
  );
