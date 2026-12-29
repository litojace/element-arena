/**
 * Holds tails that bend to HANDOVER.md, "Tails":
 *   npx tsx scripts/series/check-tails.mts [picture.jpg]
 * Each in every shared pose, from the front, the side and behind. Fails when
 * one goes through the ground or its own feet, folds over itself or shows its
 * cut root, and when it can't tell a tail that does.
 */
import { writeFileSync } from "node:fs";
import type * as Measure from "./engine/measure-tails";
import { FONT_URLS } from "./open-film";
import { moduleUrl, withFilmPage, withServer } from "./page";

const { told, missed, picture } = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ([module, fonts]) => {
        const { measureTails } = (await import(
          /* @vite-ignore */ module
        )) as typeof Measure;
        return measureTails(fonts);
      },
      [moduleUrl("scripts/series/engine/measure-tails.ts"), FONT_URLS] as const,
    ),
  ),
);
const [, , file] = process.argv;
if (file) writeFileSync(file, Buffer.from(picture.split(",")[1], "base64"));
const wrong = [...told, ...missed];
for (const it of wrong) console.log(`WRONG ${it}`);
console.log(`${wrong.length} wrong`);
if (wrong.length) process.exitCode = 1;
