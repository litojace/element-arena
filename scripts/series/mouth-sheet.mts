/**
 * Every mouth of speech on heads of the cast, to look at:
 *   npx tsx scripts/series/mouth-sheet.mts <out.png> <who,who> [mood] [views] [scale]
 * `views` is down,left,right; the scale is pixels a rig unit (3 by itself).
 */
import { writeFileSync } from "node:fs";
import type { drawMouthSheet, MouthSheet } from "./mouth-page";
import { FONT_URLS } from "./open-film";
import { moduleUrl, withFilmPage, withServer } from "./page";

const [out, cast, mood = "normal", views = "down,left", scale = "3"] =
  process.argv.slice(2);
if (!out || !cast) throw new Error("Say the picture to write and who is on it");
const sheet = {
  cast: cast.split(","),
  views: views.split(","),
  mood,
  scale: Number(scale),
} as MouthSheet;
await withServer(() =>
  withFilmPage(async (page) => {
    const url = await page.evaluate(
      async ([module, sheet, fonts]) => {
        const it = (await import(/* @vite-ignore */ module)) as {
          drawMouthSheet: typeof drawMouthSheet;
        };
        return it.drawMouthSheet(sheet, fonts);
      },
      [moduleUrl("scripts/series/mouth-page.ts"), sheet, FONT_URLS] as const,
    );
    writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
  }),
);
