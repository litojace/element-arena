// "Cute first": two champions in two directions, beside today's and beside the
// new Sunbara, which is the measure; large, and at battle size below.
//   npx tsx scripts/champion-redesign/plush-sheet.ts <out.png> [size]
import type { CharacterId } from "@arena/shared";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { sunbaraRedesign } from "../../apps/client/src/champion-redesign/sunbara";
import { PLUSH } from "./candidates";
import { picture, saveSheet } from "./sheet";

const [, , out, size = "420"] = process.argv;
const VIEW = "-6 -26 212 222";
/** A fighter's art on a phone in landscape: 84 px for the same view. */
const BATTLE = 84;
type Row = readonly [string, CharacterId, Redesign | null];
const views = ({ 1: id, 2: design }: Row, width: number) =>
  (["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure style="width:${width}px">${picture(id, design, { dir, viewBox: VIEW })}</figure>`,
    )
    .join("");
const row = (r: Row) =>
  `<section><h3>${r[0]}</h3><div class="row">${views(r, Number(size))}<div class="small">${views(r, BATTLE)}</div></div></section>`;
const block = (title: string, rows: readonly Row[]) =>
  `<div><h2>${title}</h2>${rows.map(row).join("")}</div>`;
/** One champion: today's, then the two builds. */
const compared = (name: string, id: keyof typeof PLUSH) =>
  block(name, [
    ["Today", id, null],
    ["A. Today, polished", id, PLUSH[id].A],
    ["B. Cuter", id, PLUSH[id].B],
  ]);
await saveSheet(
  out,
  `<h1>Champions 2.0, cute first</h1><p>Front, side, back, drawn by the game's own renderer. The small ones are battle size on a phone.</p>${block("The measure: the new Sunbara", [["Sunbara, as chosen", "sunbara", sunbaraRedesign]])}<div class="two">${compared("Pyranda", "pyranda")}${compared("Coilemur", "coilemur")}</div>`,
  `.two{display:flex;gap:36px}h3{font:600 24px/1.3 Archivo;margin:10px 0 6px}h2{font-size:34px}p{font-size:22px}.row{gap:4px;margin:0}.small{display:flex;flex-direction:column;gap:4px;justify-content:center}`,
);
