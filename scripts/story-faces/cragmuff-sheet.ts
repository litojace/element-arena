/**
 * Cragmuff's story faces, zoomed in: his head with each face's eyes and mouth
 * over it, a row a view, as his story page's drawings make them.
 *
 *   npx tsx scripts/story-faces/cragmuff-sheet.ts <out.png> [faces like idle,sad,sad@left]
 *
 * It needs the visual harness up on VISUAL_PORT (4291), as the pages' painter
 * does (scripts/boss-redesign/pictures.ts).
 */
import { writeFileSync } from "node:fs";
import { openBlank, withPage } from "../boss-redesign/browser";

const EVERY =
  "idle,sad,worried,gentle,surprised,ashamed,ashamed@left,listening,listening@right,determined";
const [out, faces = EVERY] = process.argv.slice(2);
if (!out) throw new Error("cragmuff-sheet: name the picture to write");

await withPage({ width: 200, height: 200 }, async (page) => {
  await openBlank(page);
  const png = await page.evaluate(
    async ({ from, faces }) => {
      const { drawFaces } = await import(/* @vite-ignore */ from);
      return drawFaces(faces) as string;
    },
    {
      from: `/@fs${new URL("./page/cragmuff-faces.ts", import.meta.url).pathname}`,
      faces: faces.split(","),
    },
  );
  writeFileSync(out, Buffer.from(png, "base64"));
});
