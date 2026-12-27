// Bosses at rest, from the front, the side and the back, on a plain ground.
//   npx tsx scripts/boss-redesign/stand.ts <out.png> <boss,boss,…> [zoom] [turns] [look] [span] [ground]
// `span`: how many of the battle's pixels a cell shows across (300; more for a wide one).
// A boss is named with its chapter and form (boss-form.ts): "grumblecrag@3gilded".
import { bossForm } from "./boss-form";
import { openBlank, withPage } from "./browser";
import type { Stand } from "./page/stand";

const [
  ,
  ,
  out,
  bosses,
  zoom = "1.4",
  turns = "0,45,90,135,180",
  look = "",
  span = "300",
  ground = "#a9bacb",
] = process.argv;
const facing = turns.split(",").map(Number);
const cell = Number(span) * Number(zoom);
const stand: Stand = {
  cells: bosses
    .split(",")
    .flatMap((name) => facing.map((turn) => ({ ...bossForm(name), turn }))),
  columns: facing.length,
  width: cell,
  height: cell,
  zoom: Number(zoom),
  floor: 0.66,
  background: ground,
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
