/**
 * The box on Voltkit's head as the films draw it, from each side of worn-views.json,
 * and the numbers Blender needs to show the same (render_worn.py):
 *   npx tsx scripts/series/box-3d/draw-worn.mts <folder> [other views.json]
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../open-film";
import { moduleUrl, withFilmPage, withServer } from "../page";
import type { Worn } from "./worn-page";

const [folder, asked = new URL("worn-views.json", import.meta.url)] =
  process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
const VIEWS = JSON.parse(readFileSync(asked, "utf8")) as Record<string, Worn>;
/** The number in chalk. */
const NUMBER = 8;
mkdirSync(folder, { recursive: true });

await withServer(() =>
  withFilmPage(async (page) => {
    const drawn = await page.evaluateHandle(
      async ([url, fonts, number]) =>
        ((await import(url)) as typeof import("./worn-page")).openWorn(
          fonts,
          number,
        ),
      [
        moduleUrl("scripts/series/box-3d/worn-page.ts"),
        FONT_URLS,
        NUMBER,
      ] as const,
    );
    for (const [name, view] of Object.entries(VIEWS)) {
      const url = await drawn.evaluate((it, asked) => it.picture(asked), view);
      writeFileSync(
        join(folder, `${name}.png`),
        Buffer.from(url.split(",")[1], "base64"),
      );
    }
  }),
);
