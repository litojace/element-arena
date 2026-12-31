/**
 * What is worn, on the head it is made for (on-heads.json), beside the game's
 * drawing of it:
 *   npx tsx scripts/series/props-3d/draw-on-heads.mts <sheet.png> <pixels an art unit> [label...]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { moduleUrl, withFilmPage, withServer } from "../page";
import { thingNamed } from "./library";
import type { OnHead } from "./on-heads-page";

const [out, dense, ...asked] = process.argv.slice(2);
if (!Number(dense)) throw new Error("Say a file and pixels an art unit");
const heads = JSON.parse(
  readFileSync(new URL("on-heads.json", import.meta.url), "utf8"),
) as Record<string, OnHead>;
const rows = (asked.length ? asked : Object.keys(heads)).map((label) => {
  const worn = heads[label];
  if (!worn)
    throw new Error(
      `Nobody wears "${label}": there are ${Object.keys(heads).join(", ")}`,
    );
  thingNamed(worn.thing);
  return { label, worn };
});
const url = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, rows, dense }) => {
        const { onHeads } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./on-heads-page");
        return onHeads(rows, dense);
      },
      {
        ...{ module: moduleUrl("scripts/series/props-3d/on-heads-page.ts") },
        ...{ rows, dense: Number(dense) },
      },
    ),
  ),
);
writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
