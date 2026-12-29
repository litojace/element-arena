/**
 * One of the game's champions as the film sees it, front, sides and back, on
 * plain paper: for a guest who is new to the film.
 *   npx tsx scripts/series/look-at.mts <out.png> <champion>
 */
import { writeFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import { moduleUrl, withFilmPage, withServer } from "./page";

const [out, id] = process.argv.slice(2);
if (!out || !id) throw new Error("Say a picture's name and a champion");
await withServer(() =>
  withFilmPage(async (page) => {
    const url = await page.evaluate(
      async ([module, id]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./look-page")
        ).drawFromEverySide(id as CharacterId),
      [moduleUrl("scripts/series/look-page.ts"), id] as const,
    );
    writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
  }),
);
