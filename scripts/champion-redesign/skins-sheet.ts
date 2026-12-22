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
    "Recolors and the front hold. Breaks: from the back the summit covers about half of a hat; back pieces (bow, wheel, cape) are small or tucked under the shell; Mended Mountain's plate stretches over the rock; snow and grass ignore most themes.",
  sunbara:
    "Hats, crowns and recolors hold. Breaks: garments and capes are cut for a narrower body and leave bare sides; paws cover the front of a garment; the bigger muzzle takes odd tones (Sunset Skipper's mint); the sunlit fur stays when a hat replaces the sun.",
  glacelle:
    "Hats, crowns and recolors hold. Breaks: Frostglaze's angel wings both land on one side; the tail crosses Frost Sentinel's cape from the back; garments stop short of the longer body; the wings lose their orange.",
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
  `<h1>${id[0].toUpperCase() + id.slice(1)}: today's skins on the new body, unchanged</h1><p>${NOTES[id]}</p><div class="grid">${list.split(",").map(block).join("")}</div>`,
  ".grid{display:grid;grid-template-columns:auto auto;gap:0 34px}",
);
