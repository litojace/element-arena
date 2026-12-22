// Every skin of a champion, today's body above the new one, front, side and
// back, to count what an adoption would have to refit.
//   npx tsx scripts/champion-redesign/all-skins.ts <out.png> <champion>
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { picture, saveSheet } from "./sheet";

const [, , out, name] = process.argv;
const id = name as CharacterId;
const skins = CHAMPION_SKINS.filter((s) => s.champion === id);
const row = (skin: string, now: boolean) =>
  `<div class="row">${(["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure style="width:150px">${picture(
          id,
          now ? null : REDESIGNS[id]!,
          { dir, look: { skin, stage: 3 }, viewBox: "-20 -40 240 246" },
        )}</figure>`,
    )
    .join("")}</div>`;
const cards = skins
  .map(
    (s) =>
      `<div>${row(s.id, true)}${row(s.id, false)}${s.id.slice(id.length + 1)} · ${s.rarity}</div>`,
  )
  .join("");
await saveSheet(
  out,
  `<h1>${name[0].toUpperCase() + name.slice(1)}: all ${skins.length} skins, today above and new below</h1><div class="all">${cards}</div>`,
  ".all{display:grid;grid-template-columns:repeat(4,auto);gap:14px 18px}.row{gap:3px;margin:0 0 3px}",
);
