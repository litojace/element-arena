// What the redesigns do to the skins fitted to today's bodies: each skin on
// today's champion (top row) and on the new one (below), front, side, back.
//   npx tsx scripts/champion-redesign/skins-sheet.ts <out.png> <champion> <skin,skin,…>
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { picture, saveSheet } from "./sheet";

const [, , out, id, list] = process.argv;
const champion = id as CharacterId;
/** What the pictures show, said plainly. */
const NOTES: Record<string, string> = {
  terradon:
    "Of 28 skins, 19 need work. From the back the summit covers part of the headwear on 16, and Mended Mountain's plate stretches over the rock; 2 need a small fix (a collar and a scarf float on the shell). 9 hold.",
  sunbara:
    "Garments wear a new cut for the wider body. Of 28 skins, 10 still need work: 5 color the bigger muzzle oddly (Sunset Skipper's mint), 2 turn the sun's rays murky, 2 are too narrow from the back, 1 has empty sleeves. 18 hold.",
  glacelle:
    "Frostglaze's angel wings sit one on each side again. Of 28 skins, 7 still need work: from the back the tail crosses a coat, cape, pack or veil on 6, and 1 has empty sleeves. 21 hold. On nearly all, the fins lose their own color.",
};
const block = (skin: string) => {
  const item = CHAMPION_SKINS.find((s) => s.id === skin);
  const look = { skin, stage: 3 };
  const row = (now: boolean) =>
    `<div class="row">${(["down", "left", "up"] as const)
      .map(
        (dir) =>
          `<figure style="width:250px">${picture(
            champion,
            now ? null : REDESIGNS[champion]!,
            { dir, look, viewBox: "-20 -40 240 246" },
          )}<figcaption>${now ? "Today" : "New"}</figcaption></figure>`,
      )
      .join("")}</div>`;
  return `<section><h2>${item?.name ?? skin} · ${item?.rarity ?? ""}</h2>${row(true)}${row(false)}</section>`;
};
await saveSheet(
  out,
  `<h1>${id[0].toUpperCase() + id.slice(1)}: today's skins on the new body</h1><p>${NOTES[id]}</p><div class="grid">${list.split(",").map(block).join("")}</div>`,
  ".grid{display:grid;grid-template-columns:auto auto;gap:0 34px}",
);
