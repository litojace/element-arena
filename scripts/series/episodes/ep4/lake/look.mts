/**
 * The empty lake, a picture a view (views.ts):
 *   npx tsx scripts/series/episodes/ep4/lake/look.mts <folder> [view…]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { moduleUrl, withFilmPage, withServer } from "../../../page";

const [folder, ...asked] = process.argv.slice(2);
if (!folder) throw new Error("Say a folder for the pictures");
mkdirSync(folder, { recursive: true });
const module = moduleUrl("scripts/series/episodes/ep4/lake/look-page.ts");
const inPage = <T,>(
  work: (page: typeof import("./look-page"), name: string) => T,
  name = "",
) =>
  withFilmPage((page) =>
    page.evaluate(
      async ({ module, work, name }) =>
        new Function(`return ${work}`)()(
          await import(/* @vite-ignore */ module),
          name,
        ) as T,
      { module, work: work.toString(), name },
    ),
  );
await withServer(async () => {
  const names = asked.length ? asked : await inPage((it) => it.viewNames());
  await Promise.all(
    names.map(async (name) => {
      const url = await inPage((it, name) => it.drawView(name), name),
        file = join(folder, `${name}.jpg`);
      writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
      console.log(file);
    }),
  );
});
