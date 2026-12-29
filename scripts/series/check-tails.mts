/**
 * Holds tails that bend to HANDOVER.md, "Tails":
 *   npx tsx scripts/series/check-tails.mts [picture.jpg]
 * Each in every shared pose, from the front, the side and behind. Fails when
 * one goes through the ground or its own feet, folds over itself or shows its
 * cut root, and when it can't tell a tail that does.
 */
import { writeFileSync } from "node:fs";
import type * as Measure from "./engine/measure-tails";
import { moduleUrl, withFilmPage, withServer } from "./page";

const { told, missed, picture } = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(async (module) => {
      const { measureTails } = (await import(
        /* @vite-ignore */ module
      )) as typeof Measure;
      return measureTails();
    }, moduleUrl("scripts/series/engine/measure-tails.ts")),
  ),
);
const [, , file] = process.argv;
if (file) writeFileSync(file, Buffer.from(picture.split(",")[1], "base64"));
const wrong = [...told, ...missed];
for (const it of wrong) console.log(`WRONG ${it}`);
console.log(`${wrong.length} wrong`);
if (wrong.length) process.exitCode = 1;
