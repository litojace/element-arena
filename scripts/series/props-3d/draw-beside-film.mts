/**
 * Fixed things of the library where a film has them (in-place.json), beside and
 * over the film's own picture:
 *   npx tsx scripts/series/props-3d/draw-beside-film.mts <sheet.png> <the episode's folder> <scale> [place...]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../page";
import type { InPlace } from "./beside-film-page";
import { thingNamed } from "./library";

const [out, episode, scale, ...asked] = process.argv.slice(2);
if (!Number(scale))
  throw new Error("Say a file, the episode's folder and a scale");
const places = JSON.parse(
  readFileSync(new URL("in-place.json", import.meta.url), "utf8"),
) as Record<string, InPlace>;
const rows = (asked.length ? asked : Object.keys(places)).map((label) => {
  const place = places[label];
  if (!place)
    throw new Error(
      `No place "${label}": there are ${Object.keys(places).join(", ")}`,
    );
  thingNamed(place.thing);
  const picture = readFileSync(join(episode, place.film)).toString("base64");
  return { label, place, url: `data:image/jpeg;base64,${picture}` };
});
const url = await withServer(() =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, rows, scale }) => {
        const { besideFilm } = (await import(
          /* @vite-ignore */ module
        )) as typeof import("./beside-film-page");
        return besideFilm(rows, scale);
      },
      {
        ...{ module: moduleUrl("scripts/series/props-3d/beside-film-page.ts") },
        ...{ rows, scale: Number(scale) },
      },
    ),
  ),
);
writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
