/**
 * Cindrake in each line it has, on the bench, and lines.json with their words:
 *   npx tsx scripts/series/episodes/ep2/cast/draw-lines.mts <folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const drawn = await page.evaluate(
      async (module) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./lines-page")
        ).drawLines(),
      moduleUrl("scripts/series/episodes/ep2/cast/lines-page.ts"),
    );
    const names = drawn.map(({ shot, line, url }, i) => {
      const name = `${String(i + 1).padStart(2, "0")}-shot-${shot}.jpg`;
      writeFileSync(
        join(folder, name),
        Buffer.from(url.split(",")[1], "base64"),
      );
      return { name, shot, line };
    });
    writeFileSync(join(folder, "lines.json"), JSON.stringify(names, null, 2));
  }),
);
