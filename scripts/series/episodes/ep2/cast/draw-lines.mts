/**
 * Cindrake in each line it has, or with the box, on the bench, and lines.json
 * with their words:
 *   npx tsx scripts/series/episodes/ep2/cast/draw-lines.mts <folder> [lines|box]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { SETS } from "./lines-page";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder, which = "lines"] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder");
if (which !== "lines" && which !== "box")
  throw new Error(`No set of poses "${which}": lines or box`);
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const { drawn, faults } = await page.evaluate(
      async ({ module, which }) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./lines-page")
        ).drawLines(which),
      {
        module: moduleUrl("scripts/series/episodes/ep2/cast/lines-page.ts"),
        which: which as keyof typeof SETS,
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
