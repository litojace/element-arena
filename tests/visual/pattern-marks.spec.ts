import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";
import { PLACE_COMMAND } from "../../scripts/mark-spots/files";
import { blankPage } from "../../scripts/mark-spots/page";
import { CLASSIC } from "./cast";

/**
 * Every rune, petal, star and status light of a skin's print is whole where
 * the player sees it (the lead, 25 Dec: Storm Revenant's runes ran past its
 * paws, onto a toe, and were cut to bare lines by the breastplate). Each is
 * looked for in the finished picture, in all three views and at every
 * Awakening stage (docs/pattern-marks.md).
 */
const ROOT = fileURLToPath(new URL("../..", import.meta.url));

for (const id of Object.keys(CHARACTERS).sort())
  test(`${id}: every mark of its skins' prints is whole`, async ({
    context,
  }) => {
    test.skip(CLASSIC, "Version 1 prints one wallpaper, without places");
    test.setTimeout(180_000);
    const page = await blankPage(context);
    const cut: string[] = await page.evaluate(
      async ({ root, id }) => {
        const { cutMarks, printedSkins } = await import(
          `/@fs${root}scripts/mark-spots/room.ts`
        );
        const { MARK_VIEWS } = await import(
          `/@fs${root}apps/client/src/skins/mark-spots.ts`
        );
        const out: string[] = [];
        for (const print of printedSkins([id]))
          for (const view of MARK_VIEWS)
            out.push(...(await cutMarks(print, view)));
        return out;
      },
      { root: ROOT, id },
    );
    expect(cut, `place them again: ${PLACE_COMMAND}`).toEqual([]);
  });
