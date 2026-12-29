/**
 * Each of the cast in the film's clothes with its limbs bent by a scene: three
 * seconds of a walk as a strip, and its arms' poses from every side.
 *   npx tsx scripts/series/episodes/ep3/cast/draw-bent.mts <folder> [who …]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import type * as Arms from "./arms-page";
import { LOOKS, type Who } from "./dressed";
import type * as Walk from "./walk-page";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
const cast = Object.keys(LOOKS) as Who[],
  unknown = asked.find((it) => !(it in LOOKS));
if (unknown) throw new Error(`${unknown} is not in this film's cast (${cast})`);
mkdirSync(folder, { recursive: true });

const HERE = "scripts/series/episodes/ep3/cast";
const pages = [
  moduleUrl(`${HERE}/walk-page.ts`),
  moduleUrl(`${HERE}/arms-page.ts`),
] as const;
const draw = (who: Who) =>
  withFilmPage(async (page) => {
    const drawn = await page.evaluate(
      async ([walk, arms, who]) => {
        const { drawWalk } = (await import(
          /* @vite-ignore */ walk
        )) as typeof Walk;
        const { drawArms } = (await import(
          /* @vite-ignore */ arms
        )) as typeof Arms;
        return { walk: await drawWalk(who), arms: await drawArms(who) };
      },
      [...pages, who] as const,
    );
    for (const [what, url] of Object.entries(drawn))
      writeFileSync(
        join(folder, `${what}-${who}.jpg`),
        Buffer.from(url.split(",")[1], "base64"),
      );
  });
await withServer(() =>
  Promise.all(
    cast.filter((who) => !asked.length || asked.includes(who)).map(draw),
  ),
);
