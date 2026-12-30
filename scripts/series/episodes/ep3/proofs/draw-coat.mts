/**
 * Pyranda's raincoat, a picture of each pose (coat-page.ts):
 *   npx tsx scripts/series/episodes/ep3/proofs/draw-coat.mts <folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const pictures = await page.evaluate(
      async ({ module, fonts }) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./coat-page")
        ).drawCoats(fonts),
      {
        module: moduleUrl("scripts/series/episodes/ep3/proofs/coat-page.ts"),
        fonts: FONT_URLS,
      },
    );
    for (const { name, url } of pictures)
      writeFileSync(
        join(folder, `${name}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  }),
);
