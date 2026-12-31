/**
 * Paints the raid bosses' posters (docs/raid-boss-splash.md), from the bosses
 * cut out by cut.ts:
 *
 *   npx vite --config tests/visual/vite.config.ts --port 4291 --strictPort
 *   npx tsx scripts/boss-posters/paint.ts <cuts> <out> <boss> [<picture> ...]
 *
 * Writes <out>/<boss>-<picture>.png. SCALE=0.4 paints a small first look;
 * FINER=1 paints without smoothing the edges.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openBlank, withPage } from "../boss-redesign/browser";
import type { PictureName } from "./page/poster";

const [cuts, out, boss, ...asked] = process.argv.slice(2);
if (!boss) throw Error("Usage: paint.ts <cuts> <out> <boss> [<picture> ...]");
const names = (
    asked.length ? asked : ["hero", "portrait", "thumb"]
  ) as PictureName[],
  scale = Number(process.env.SCALE ?? 1),
  finer = Number(process.env.FINER ?? 2),
  here = (file: string) => `/@fs${new URL(file, import.meta.url).pathname}`;
mkdirSync(out, { recursive: true });
await withPage({ width: 200, height: 200 }, async (page) => {
  // The cutouts, wherever they are, on the page's own origin.
  await page.route("**/boss-cuts/*", (r) =>
    r.fulfill({ path: path.join(cuts, path.basename(r.request().url())) }),
  );
  for (const name of names) {
    await openBlank(page);
    const from = Date.now(),
      url = await page.evaluate(
        async ({ module, boss, name, scale, finer }) => {
          const { paintPicture } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("./page/paint");
          return paintPicture(boss, name, "/boss-cuts", scale, finer);
        },
        { module: here("./page/paint.ts"), boss, name, scale, finer },
      );
    writeFileSync(
      path.join(out, `${boss}-${name}.png`),
      Buffer.from(url.split(",")[1], "base64"),
    );
    console.log(boss, name, `${((Date.now() - from) / 1000).toFixed(0)} s`);
  }
});
