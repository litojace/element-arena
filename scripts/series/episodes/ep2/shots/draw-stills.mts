/**
 * One full-size picture of each shot, and what is wrong in it:
 *   npx tsx scripts/series/episodes/ep2/shots/draw-stills.mts <folder> [shot…]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { labelOf, numberFrom } from "../plan/shots";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder");
mkdirSync(folder, { recursive: true });
const module = moduleUrl("scripts/series/episodes/ep2/shots/stills-page.ts");
const wrong = await withServer(() =>
  withFilmPage(async (page) => {
    const shots = asked.length
      ? asked.map(numberFrom)
      : await page.evaluate(
          async (module) =>
            (
              (await import(
                /* @vite-ignore */ module
              )) as typeof import("./stills-page")
            ).stagedShots(),
          module,
        );
    let wrong = 0;
    for (const shot of shots) {
      const { url, faults } = await page.evaluate(
        async ({ module, fonts, shot }) =>
          (
            (await import(
              /* @vite-ignore */ module
            )) as typeof import("./stills-page")
          ).drawStill(fonts, shot),
        { module, fonts: FONT_URLS, shot },
      );
      const file = join(folder, `${labelOf(shot).padStart(2, "0")}.jpg`);
      writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      for (const it of faults) console.log(`WRONG shot ${shot}: ${it}`);
      wrong += faults.length;
      console.log(file);
    }
    return wrong;
  }),
);
console.log(`${wrong} wrong`);
if (wrong) process.exitCode = 1;
