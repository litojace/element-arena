/**
 * One full-size picture of each staged shot:
 *   npx tsx scripts/series/episodes/ep3/shots/draw-stills.mts <folder> [shot…]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const module = moduleUrl("scripts/series/episodes/ep3/shots/stills-page.ts");
/** (A page a shot: each loads its own cast.) */
async function draw(shot: number) {
  await withFilmPage(async (page) => {
    const url = await page.evaluate(
      async ({ module, fonts, shot }) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./stills-page")
        ).drawStill(fonts, shot),
      { module, fonts: FONT_URLS, shot },
    );
    const file = join(folder, `${String(shot).padStart(2, "0")}.jpg`);
    writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
    console.log(file);
  });
}
await withServer(async () => {
  const shots = asked.length
    ? asked.map(Number)
    : await withFilmPage((page) =>
        page.evaluate(
          async (module) =>
            (
              (await import(
                /* @vite-ignore */ module
              )) as typeof import("./stills-page")
            ).stagedShots(),
          module,
        ),
      );
  for (const shot of shots) await draw(shot);
});
