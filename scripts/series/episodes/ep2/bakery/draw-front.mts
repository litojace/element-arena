/**
 * The bakery from the street, empty, as one picture.
 *   npx tsx scripts/series/episodes/ep2/bakery/draw-front.mts <out.jpg>
 */
import { writeFileSync } from "node:fs";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [out] = process.argv.slice(2);
if (!out) throw new Error("Say a picture's name");
await withServer(() =>
  withFilmPage(async (page) => {
    const url = await page.evaluate(
      async ([module, fonts]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./front-page")
        ).drawBakeryFront(fonts),
      [
        moduleUrl("scripts/series/episodes/ep2/bakery/front-page.ts"),
        FONT_URLS,
      ] as const,
    );
    writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
  }),
);
