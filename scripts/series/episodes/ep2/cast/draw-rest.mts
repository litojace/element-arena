/**
 * A guest at rest: from every side beside the game's own body, and standing in
 * the kitchen.
 *   npx tsx scripts/series/episodes/ep2/cast/draw-rest.mts <folder> <champion>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { CharacterId } from "@arena/shared";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder, id] = process.argv.slice(2);
if (!folder || !id) throw new Error("Say a folder and a champion");
mkdirSync(folder, { recursive: true });
await withServer(() =>
  withFilmPage(async (page) => {
    const { alone, inRoom } = await page.evaluate(
      async ([module, fonts, id]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./rest-page")
        ).drawAtRest(fonts, id as CharacterId),
      [
        moduleUrl("scripts/series/episodes/ep2/cast/rest-page.ts"),
        FONT_URLS,
        id,
      ] as const,
    );
    for (const [kind, pictures] of Object.entries({ alone, inRoom }))
      pictures.forEach(({ url }, i) =>
        writeFileSync(
          join(
            folder,
            `${id}-${kind}-${i + 1}.${url.startsWith("data:image/png") ? "png" : "jpg"}`,
          ),
          Buffer.from(url.split(",")[1], "base64"),
        ),
      );
  }),
);
