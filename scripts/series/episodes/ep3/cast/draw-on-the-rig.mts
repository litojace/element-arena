/**
 * The cast in this film's clothes on the rigs that move them, from every side:
 * each at rest, and with its mouth open.
 *   npx tsx scripts/series/episodes/ep3/cast/draw-on-the-rig.mts <folder>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { LOOKS, type Who } from "./dressed";

const [folder] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const MOUTHS = ["own", "open"] as const;
const draw = (who: Who, mouth: (typeof MOUTHS)[number]) =>
  withFilmPage(async (page) => {
    const url = await page.evaluate(
      async ([module, who, mouth]) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./on-the-rig-page")
        ).drawDressed(who, mouth),
      [
        moduleUrl("scripts/series/episodes/ep3/cast/on-the-rig-page.ts"),
        who,
        mouth,
      ] as const,
    );
    writeFileSync(
      join(folder, `${who}-${mouth}.png`),
      Buffer.from(url.split(",")[1], "base64"),
    );
  });
await withServer(async () => {
  for (const mouth of MOUTHS)
    await Promise.all(
      (Object.keys(LOOKS) as Who[]).map((who) => draw(who, mouth)),
    );
});
