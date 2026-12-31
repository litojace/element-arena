/**
 * Things of the library as a film draws them, at the turns of turns.json, today's
 * drawing first (old/<name>.svg, cm to its unit in turns.json):
 *   npx tsx scripts/series/props-3d/draw-sheet.mts <sheet.png> <cm in a cell> <pixels a cm> <thing>...
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { moduleUrl, withFilmPage, withServer } from "../page";
import { measured, restNamed, restsOf } from "./at-rest";
import type { View } from "./engine/view";
import { thingNamed, type ThingName } from "./library";
import type { Row } from "./sheet-page";

const [out, cell, cm, ...names] = process.argv.slice(2);
if (!names.length)
  throw new Error("Say a file, cm in a cell, pixels a cm and things");
names.forEach(thingNamed);
const read = (name: string) =>
    readFileSync(new URL(name, import.meta.url), "utf8"),
  turns = JSON.parse(read("turns.json")) as {
    every: Record<string, View>;
    more: Partial<Record<string, Record<string, View>>>;
    old: Partial<Record<string, number>>;
  };
const rows = names.map((name): Row => {
  const unit = turns.old[name];
  return {
    name: name as ThingName,
    views: [
      ...Object.entries({ ...turns.every, ...turns.more[name] }).map(
        ([label, view]) => ({ label, view }),
      ),
      ...restsOf(name as ThingName).map((label) => {
        const rest = restNamed(name as ThingName, label, { above: 12 });
        return { label: `at rest: ${label}`, view: rest.view, rest };
      }),
    ],
    ...(unit && existsSync(new URL(`old/${name}.svg`, import.meta.url))
      ? { old: { markup: read(`old/${name}.svg`), unit } }
      : {}),
  };
});
const { url, times } = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, rows, cm, cell }) => {
        const { sheetOf } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./sheet-page");
        return sheetOf(rows, cm, cell);
      },
      {
        ...{ module: moduleUrl("scripts/series/props-3d/sheet-page.ts"), rows },
        ...{ cm: Number(cm), cell: Number(cell) },
      },
    ),
  ),
);
writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
for (const name of names) {
  const { size, weight } = measured(name as ThingName),
    said = (all: readonly number[]) => all.map((v) => v.toFixed(1)).join(" x ");
  console.log(`${name}: ${said(size)} cm, its weight at ${said(weight)}`);
}
console.log(times.join("\n"));
