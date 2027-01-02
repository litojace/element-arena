// Writes what measure.py models: each boss's head and its faces as drawn now.
//   npx tsx scripts/boss-redesign/face-blender/export.ts <folder> [name,…]
// Needs the visual harness on VISUAL_PORT (4291).
import { mkdirSync, writeFileSync } from "node:fs";
import { openBlank, withPage } from "../browser";

const [, , folder, only] = process.argv;
if (!folder) throw Error("which folder?");
mkdirSync(folder, { recursive: true });
await withPage({ width: 200, height: 200 }, async (page) => {
  await openBlank(page);
  const from = `/@fs${process.cwd()}/scripts/boss-redesign/page/head-forms.ts`,
    names =
      only?.split(",") ??
      (await page.evaluate(
        async (from) => Object.keys((await import(from)).HEAD_FORMS),
        from,
      ));
  for (const name of names) {
    const head = await page.evaluate(
      async ({ from, name }) => (await import(from)).headForm(name),
      { from, name },
    );
    writeFileSync(`${folder}/${name}.json`, JSON.stringify(head));
    console.log(name, head.solid.count.join("×"));
  }
});
