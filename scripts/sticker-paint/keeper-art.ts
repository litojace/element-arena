// The Keepers the comic stickers show, as their 2.0 designs draw them now: one
// hash each, over the files that paint the design (scripts/boss-redesign/)
// and where the fight's code puts its pieces in the stickers' poses
// (keeperPlacements, story/stickers/paint/sticker-art.ts). `paint.spec.ts`
// notes them beside the pictures; tests/unit/stickers.test.ts fails for a
// Keeper redrawn since. The placements are made in the page or by vitest and
// handed in, as the champions' drawings are (champion-art.ts).
import { createHash } from "node:crypto";
import { SHIPPED, inputsHash } from "../boss-redesign/picture-inputs";

/** The boss a Keeper is a part of, where that isn't its own name. */
const PART_OF: Record<string, string> = {
  fizz: "storm-twins",
  crackle: "storm-twins",
};

function designHash(keeper: string) {
  const boss = PART_OF[keeper] ?? keeper,
    page = SHIPPED.find((s) => s.boss === boss);
  if (!page) throw new Error(`keeper-art: no 2.0 design for "${keeper}"`);
  return inputsHash(page);
}

export const keeperHashes = (
  placements: Record<string, string>,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(placements)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([keeper, placed]) => [
        keeper,
        createHash("sha256")
          .update(`${designHash(keeper)}\0${placed}`)
          .digest("hex"),
      ]),
  );
