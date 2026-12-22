// Direction A for a group: each champion as today above and new below, in
// three views, large and at battle size.
//   npx tsx scripts/champion-redesign/compare-sheet.ts <out.png> <size> <id>...
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { POLISHED } from "./candidates";
import { picture, saveSheet } from "./sheet";

const [, , out, size, ...ids] = process.argv;
const VIEW = "-6 -26 212 222";
/** A fighter's art on a phone in landscape: 84 px for the same view. */
const BATTLE = 84;
const DIRS = ["down", "left", "up"] as const;
const views = (id: CharacterId, design: Redesign | null, width: number) =>
  DIRS.map(
    (dir) =>
      `<figure style="width:${width}px">${picture(id, design, { dir, viewBox: VIEW })}</figure>`,
  ).join("");
const row = (label: string, id: CharacterId, design: Redesign | null) =>
  `<h3>${label}</h3><div class="row">${views(id, design, Number(size))}<div class="small">${views(id, design, BATTLE)}</div></div>`;
const champion = (id: CharacterId) => {
  const versions = Object.entries(POLISHED[id] ?? {});
  return `<section><h2>${CHARACTERS[id].name}</h2>${row("Today", id, null)}${versions.map(([name, d]) => row(name, id, d)).join("")}</section>`;
};
await saveSheet(
  out,
  `<h1>Champions 2.0, direction A</h1><p>Front, side, back, drawn by the game's own renderer. The small ones are battle size on a phone.</p><div class="grid">${(ids as CharacterId[]).map(champion).join("")}</div>`,
  `.grid{display:grid;grid-template-columns:repeat(2,max-content);gap:12px 36px}h3{font:600 20px/1.3 Archivo;margin:8px 0 4px}.row{gap:4px;margin:0}.small{display:flex;flex-direction:column;gap:4px;justify-content:center}`,
);
