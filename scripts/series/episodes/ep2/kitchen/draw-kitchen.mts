/**
 * The empty kitchen: the whole of it from the side (A), where
 * the chase runs, and from past its right end (B).
 *   npx tsx scripts/series/episodes/ep2/kitchen/draw-kitchen.mts <folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { VIEWS } from "./views";

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const pictures = await page.evaluate(
      async ([module, views]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./kitchen-page")
        ).drawEmptyKitchen(views),
      [
        moduleUrl("scripts/series/episodes/ep2/kitchen/kitchen-page.ts"),
        VIEWS,
      ] as const,
    );
    for (const { name, url } of pictures)
      writeFileSync(
        join(folder, `${name}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  }),
);
