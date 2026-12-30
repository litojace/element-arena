/**
 * Every mouth of speech on heads of the cast, to look at:
 *   npx tsx scripts/series/mouth-sheet.mts <out.png> <who,who> [mood] [views] [scale] [held]
 * `views` is down,left,right; the scale is pixels a rig unit (3 by itself);
 * `held` names mouths held with nothing said (shut,open,shout), for a sheet of
 * those.
 */
import { writeFileSync } from "node:fs";
import type { drawMouthSheet, MouthSheet } from "./mouth-page";
import { moduleUrl, withFilmPage, withServer } from "./page";

const [out, cast, mood = "normal", views = "down,left", scale = "3", held] =
  process.argv.slice(2);
if (!out || !cast) throw new Error("Say the picture to write and who is on it");
const sheet = {
  cast: cast.split(","),
  views: views.split(","),
  mood,
  scale: Number(scale),
  held: held?.split(","),
} as MouthSheet;
await withServer(() =>
  withFilmPage(async (page) => {
    const url = await page.evaluate(
      async ([module, sheet]) => {
        const it = (await import(/* @vite-ignore */ module)) as {
          drawMouthSheet: typeof drawMouthSheet;
        };
        return it.drawMouthSheet(sheet);
      },
      [moduleUrl("scripts/series/mouth-page.ts"), sheet] as const,
    );
    writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
  }),
);
