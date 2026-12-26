// Every costume of a champion on its 2.0 body, large, eight to a picture, to
// look over what sits at its arms: front, side and back.
//   npx tsx scripts/champion-redesign/costume-look.ts <outDir> <champion> [skin,skin…]
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { picture, saveSheet } from "./sheet";

const [, , out, name, only] = process.argv;
const id = name as CharacterId;
const PER_PICTURE = 8;
const nameOf = (skin: string) => skin.slice(id.length + 1);
const skins = CHAMPION_SKINS.filter(
  (s) => s.champion === id && (!only || only.split(",").includes(nameOf(s.id))),
);
const card = (skin: string) =>
  `<div><div class="row">${(["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure>${picture(id, POLISHED[id]!, {
          dir,
          look: { skin, stage: 3 },
          viewBox: "-6 -34 212 216",
        })}</figure>`,
    )
    .join("")}</div>${nameOf(skin)}</div>`;
for (let from = 0; from < skins.length; from += PER_PICTURE)
  await saveSheet(
    `${out}/${id}-${from / PER_PICTURE + 1}.png`,
    `<div class="all">${skins
      .slice(from, from + PER_PICTURE)
      .map((s) => card(s.id))
      .join("")}</div>`,
    "main{padding:6px}.all{display:grid;grid-template-columns:auto auto;gap:4px 10px}.row{gap:2px;margin:0}figure{width:330px}",
  );
