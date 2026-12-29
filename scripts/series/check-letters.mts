/**
 * That a page of the film can't write in a fallback font
 * (engine/own-letters.ts): in a page without its fonts, and for a letter that
 * they lack, it must stop; with them, a box's label must go through.
 *   npx tsx scripts/series/check-letters.mts
 */
import { FONT_URLS } from "./open-film";
import { moduleUrl, withFilmPage, withServer } from "./page";

const TRIES = [
  { what: "a label before its fonts", load: false, text: "DO NOT OPEN" },
  { what: "a label in its fonts", load: true, text: "DO NOT OPEN", fine: true },
  { what: "a letter its fonts lack", load: true, text: "ĐỪNG MỞ" },
] as const;

const wrong = await withServer(() =>
  withFilmPage(async (page) => {
    let wrong = 0;
    for (const { what, load, text, ...rest } of TRIES) {
      const stopped = await page.evaluate(
        async ({ module, fonts, load, text }) => {
          if (load && ![...document.fonts].length)
            await (
              (await import(
                /* @vite-ignore */ module
              )) as typeof import("./engine/fonts")
            ).loadFonts(fonts);
          const c = document.createElement("canvas").getContext("2d")!;
          c.font = "20px Anton";
          try {
            c.fillText(text, 0, 20);
          } catch (e) {
            return (e as Error).message;
          }
        },
        {
          ...{ module: moduleUrl("scripts/series/engine/fonts.ts") },
          ...{ fonts: FONT_URLS, load, text },
        },
      );
      const ok = !stopped === "fine" in rest;
      if (!ok) wrong += 1;
      console.log(`${ok ? "ok   " : "WRONG"} ${what}: ${stopped ?? "written"}`);
    }
    return wrong;
  }),
);
console.log(`${wrong} wrong`);
if (wrong) process.exitCode = 1;
