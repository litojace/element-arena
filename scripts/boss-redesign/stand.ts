// Bosses at rest, from the front, the side and the back, on a plain ground.
//   npx tsx scripts/boss-redesign/stand.ts <out.png> <boss,boss,…> [zoom] [turns] [look]
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import { openBlank, withPage } from "./browser";
import type { Stand } from "./page/stand";

const [, , out, bosses, zoom = "1.4", turns = "0,45,90,135,180", look = ""] =
  process.argv;
const facing = turns.split(",").map(Number);
const cell = 300 * Number(zoom);
const stand: Stand = {
  cells: bosses.split(",").flatMap((name) => {
    // "storm-twins:0" and ":1" show one twin.
    const [boss, twin] = name.split(":");
    return facing.map((turn) => ({
      boss: boss as RaidBossId,
      turn,
      twin: twin === undefined ? undefined : (Number(twin) as 0 | 1),
    }));
  }),
  columns: facing.length,
  width: cell,
  height: cell,
  zoom: Number(zoom),
  floor: 0.66,
  background: "#a9bacb",
  look,
};
const height = Math.ceil(stand.cells.length / stand.columns) * stand.height;
await withPage({ width: stand.columns * stand.width, height }, async (page) => {
  await openBlank(page);
  await page.evaluate(
    async ({ root, stand }) => {
      const { drawStand } = await import(
        `/@fs${root}/scripts/boss-redesign/page/stand.ts`
      );
      await drawStand(stand);
    },
    { root: process.cwd(), stand },
  );
  await page.screenshot({ path: out });
});
