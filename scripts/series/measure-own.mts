/**
 * How long and how thick a champion's own arms are at rest, in rig units:
 *   npx tsx scripts/series/measure-own.mts <champion …>
 * For a guest who is new to the film (engine/resting.ts, engine/skeleton.ts).
 */
import type { CharacterId } from "@arena/shared";
import { moduleUrl, withFilmPage, withServer } from "./page";

const cast = process.argv.slice(2) as CharacterId[];
if (!cast.length) throw new Error("Say a champion");
await withServer(() =>
  withFilmPage(async (page) => {
    for (const id of cast) {
      const arms = await page.evaluate(
        async ([module, id]) =>
          (
            (await import(
              /* @vite-ignore */ module
            )) as typeof import("./engine/measure-own")
          ).measureOwnArms(id),
        [moduleUrl("scripts/series/engine/measure-own.ts"), id] as const,
      );
      for (const { view, part, long, wide } of arms)
        console.log(
          `${id} ${view} ${part}: ${long.toFixed(1)} long, ${wide.toFixed(1)} thick`,
        );
    }
  }),
);
