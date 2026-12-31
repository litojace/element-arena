/**
 * The spoon as the film draws it, at each turn of turns.json, on one sheet:
 *   npx tsx scripts/series/spoon-3d/draw-turns.mts <sheet.png> [pixels to a cm] [other turns.json]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { moduleUrl, withFilmPage, withServer } from "../page";
import type { Turn } from "./turns-page";

const [out, cm = "6", asked = new URL("turns.json", import.meta.url)] =
  process.argv.slice(2);
if (!out) throw new Error("Say a file for the sheet");
const turns = JSON.parse(readFileSync(asked, "utf8")) as Turn[];

const url = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, turns, cm }) => {
        const { turnsSheet } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./turns-page");
        return turnsSheet(turns, 5, cm);
      },
      {
        module: moduleUrl("scripts/series/spoon-3d/turns-page.ts"),
        turns,
        cm: Number(cm),
      },
    ),
  ),
);
writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
console.log(`${out}: ${turns.length} turns`);
