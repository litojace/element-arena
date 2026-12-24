/**
 * The arms of the bare champions, close up: one picture a champion, from the
 * front, the side and the back, with a row at battle size under them.
 *
 *   npx tsx scripts/champion-redesign/arms-close-up.ts <folder> [id,id…]
 */
import { mkdirSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { withPage } from "./browser";
import { picture } from "./sheet";

const VIEWS = ["down", "left", "up"] as const;
/** From the chin to the floor. */
const CLOSE = "20 92 160 108";
const STYLE = `body{margin:0;background:#a9bacb}main{width:1860px}
.big,.small{display:flex}.big svg{width:620px;height:418.5px}
.small{gap:20px;padding:4px 20px}.small svg{width:69px;height:70px}`;

const [folder, only] = process.argv.slice(2);
if (!folder) throw new Error("arms-close-up: name the folder to write to");
mkdirSync(folder, { recursive: true });
const ids = (only?.split(",") ?? Object.keys(POLISHED)) as CharacterId[];
await withPage({ width: 1900, height: 700, scale: 1 }, async (page) => {
  for (const id of ids) {
    const row = (viewBox?: string) =>
      VIEWS.map((dir) => picture(id, POLISHED[id]!, { dir, viewBox })).join("");
    await page.setContent(
      `<style>${STYLE}</style><main><div class="big">${row(CLOSE)}</div><div class="small">${row()}</div></main>`,
    );
    await page.locator("main").screenshot({ path: `${folder}/${id}.png` });
  }
});
