/**
 * The cast of episode 4 on the rigs that move them, from every side:
 *   npx tsx scripts/series/episodes/ep4/cast/draw-on-the-rig.mts <folder> [who…]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CharacterId } from "@arena/shared";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const CAST = ["mossloth", "pyranda", "voltkit", "glacelle"];
await withServer(() =>
  Promise.all(
    (asked.length ? asked : CAST).map((who) =>
      withFilmPage(async (page) => {
        const url = await page.evaluate(
          async ([module, who]) =>
            (
              (await import(
                /* @vite-ignore */ module
              )) as typeof import("./on-the-rig-page")
            ).drawDressed(who as CharacterId, "own"),
          [
            moduleUrl("scripts/series/episodes/ep4/cast/on-the-rig-page.ts"),
            who,
          ] as const,
        );
        const file = join(folder, `${who}.png`);
        writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
        console.log(file);
      }),
    ),
  ),
);
