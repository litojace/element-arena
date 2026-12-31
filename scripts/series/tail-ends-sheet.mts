/**
 * The ends of Pyranda's and Cindrake's tails, large, to look at:
 *   npx tsx scripts/series/tail-ends-sheet.mts <picture.png>
 */
import { writeFileSync } from "node:fs";
import type * as Ends from "./engine/draw-tail-ends";
import { moduleUrl, withFilmPage, withServer } from "./page";

const [, , file] = process.argv;
if (!file) throw new Error("Say where the picture goes");
const picture = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(async (module) => {
      const { drawTailEnds } = (await import(
        /* @vite-ignore */ module
      )) as typeof Ends;
      return drawTailEnds();
    }, moduleUrl("scripts/series/engine/draw-tail-ends.ts")),
  ),
);
writeFileSync(file, Buffer.from(picture.split(",")[1], "base64"));
