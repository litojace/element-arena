/** Where each act's body takes its tail, for soft_tail.py:
 *    npx tsx scripts/series/tails/track.mts <folder> [act...] */
import { mkdirSync, writeFileSync } from "node:fs";
import { actsAsked, withActs, type Acts } from "./act-page.mts";

const [, , folder, ...asked] = process.argv;
if (!folder) throw new Error("Usage: track.mts <folder> [act...]");
mkdirSync(folder, { recursive: true });
await withActs(async (page) => {
  for (const name of await actsAsked(page, asked)) {
    const track = await page.evaluate(
      (it) => (window as unknown as { acts: Acts }).acts.track(it),
      name,
    );
    writeFileSync(`${folder}/${name}.track.json`, JSON.stringify(track));
    console.log(`${name}: ${track.roots.length} frames`);
  }
});
