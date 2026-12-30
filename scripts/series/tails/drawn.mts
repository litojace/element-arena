/** Writes drawn.json: `npx tsx scripts/series/tails/drawn.mts` */
import { writeFileSync } from "node:fs";
import { FONT_URLS } from "../open-film";
import { moduleUrl, withFilmPage, withServer } from "../page";
import type * as Measure from "./measure-drawn";

const drawn = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ([module, fonts]) => {
        const { measureDrawn } = (await import(
          /* @vite-ignore */ module
        )) as typeof Measure;
        return measureDrawn(fonts);
      },
      [moduleUrl("scripts/series/tails/measure-drawn.ts"), FONT_URLS] as const,
    ),
  ),
);
writeFileSync(
  new URL("drawn.json", import.meta.url),
  `${JSON.stringify(drawn)}\n`,
);
