// One champion's Goldmend, today above the redesign: Stage III enlarged from
// the front, the side and the back, then Stages II and I.
//   npx tsx scripts/champion-redesign/goldmend-sheet.ts <folder> [champion...]
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { designInUse } from "../../apps/client/src/champion-redesign/in-use";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { picture, saveSheet } from "./sheet";

const [, , folder, ...asked] = process.argv;
const DIRS = [
  ["down", "front"],
  ["left", "side"],
  ["up", "back"],
] as const;
/** Room for the tallest ears, both ends of the tails and the shadow. */
const VIEW = "-14 -30 228 228";

const row = (
  id: CharacterId,
  design: Redesign | null,
  stage: number,
  wide: number,
  whose: string,
) =>
  DIRS.map(
    ([dir, view]) =>
      `<figure style="width:${wide}px">${picture(id, design, {
        dir,
        viewBox: VIEW,
        look: { skin: `${id}-goldmend`, stage },
      })}<figcaption>${whose}, ${view}</figcaption></figure>`,
  ).join("");

for (const id of (asked.length
  ? asked
  : Object.keys(CHARACTERS)) as CharacterId[]) {
  const newest = designInUse(id) ?? null;
  const both = (stage: number, wide: number) =>
    `<div class="row">${row(id, null, stage, wide, "Today")}</div><div class="row">${row(id, newest, stage, wide, "New")}</div>`;
  await saveSheet(
    `${folder}/${id}.png`,
    `<h1>${CHARACTERS[id].name} · Goldmend</h1><h2>Stage III</h2>${both(3, 480)}<div class="stages"><div><h2>Stage II</h2>${both(2, 238)}</div><div><h2>Stage I</h2>${both(1, 238)}</div></div>`,
    ".row{gap:6px;margin:0 0 6px}.stages{display:flex;gap:12px}.stages figcaption{font-size:13px}",
  );
}
