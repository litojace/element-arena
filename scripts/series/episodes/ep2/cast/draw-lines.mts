/**
 * One of the cast in each line it has, and lines.json with their words. The
 * sets are SETS in lines-page.ts:
 *   npx tsx scripts/series/episodes/ep2/cast/draw-lines.mts <folder> [set] [--bare-necks]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { SETS } from "./lines-page";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const BARE_NECKS = "--bare-necks",
  [folder, which = "lines"] = process.argv
    .slice(2)
    .filter((it) => it !== BARE_NECKS),
  bareNecks = process.argv.includes(BARE_NECKS);
if (!folder) throw new Error("Say a folder");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const { drawn, faults } = await page.evaluate(
      async ({ module, fonts, which, bareNecks }) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./lines-page")
        ).drawLines(fonts, which, bareNecks),
      {
        module: moduleUrl("scripts/series/episodes/ep2/cast/lines-page.ts"),
        fonts: FONT_URLS,
        which: which as keyof typeof SETS,
        bareNecks,
      },
    );
    const names = drawn.map(({ shot, line, url }, i) => {
      const name = `${String(i + 1).padStart(2, "0")}-shot-${shot}.jpg`;
      writeFileSync(
        join(folder, name),
        Buffer.from(url.split(",")[1], "base64"),
      );
      return { name, shot, line };
    });
    for (const it of faults) console.log(`WRONG ${it}`);
    if (faults.length) process.exitCode = 1;
    writeFileSync(join(folder, "lines.json"), JSON.stringify(names, null, 2));
  }),
);
