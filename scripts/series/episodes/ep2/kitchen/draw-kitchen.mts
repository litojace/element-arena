/**
 * The empty kitchen, in one look: the whole of it from the side (A), where
 * the chase runs, and from past its right end (B).
 *   npx tsx scripts/series/episodes/ep2/kitchen/draw-kitchen.mts <folder> <sweet|hearth>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { VIEWS } from "./views";
import type { LookName } from "./looks";

const [folder, look] = process.argv.slice(2);
if (!folder || !look) throw new Error("Say a folder and a look");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const pictures = await page.evaluate(
      async ([module, look, views]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./kitchen-page")
        ).drawEmptyKitchen(look as LookName, views),
      [
        moduleUrl("scripts/series/episodes/ep2/kitchen/kitchen-page.ts"),
        look,
        VIEWS,
      ] as const,
    );
    for (const { name, url } of pictures)
      writeFileSync(
        join(folder, `${look}-${name}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  }),
);
