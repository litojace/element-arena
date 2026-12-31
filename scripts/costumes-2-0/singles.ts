// The eighteen Epic skins that belong to no collection, by champion, and what a
// review of them shows.
//   npx tsx scripts/costumes-2-0/singles.ts <out.png> <champion,…> [rows] [px] [viewBox]
// rows: any of today,new,bare,wardrobe,fight (new when left out). `wardrobe`
// is everything else that champion wears in 2.0, at fight size.
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  previewUntailored,
  tailoredFor,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { SINGLES } from "../../apps/client/src/skins/tailored/singles";
import { picture, saveSheet } from "../champion-redesign/sheet";

offerWaiting();
const VIEWS = ["down", "left", "up"] as const,
  FIGHT_PX = 78;
const [, , out, asked, rows = "new", size = "420", view = "-14 -26 228 222"] =
  process.argv;

const views = (id: CharacterId, skin: string | null, px: number) =>
  VIEWS.map(
    (dir) =>
      `<figure style="width:${px}px">${picture(id, POLISHED[id]!, {
        dir,
        look: skin ? { skin, stage: 1 } : null,
        viewBox: view,
      })}</figure>`,
  ).join("");
const today = (id: CharacterId, skin: string, px: number) => {
  previewUntailored(skin, true);
  const row = views(id, skin, px);
  previewUntailored(skin, false);
  return row;
};
const rowOf: Record<
  string,
  (id: CharacterId, skin: string, px: number) => string
> = {
  today: (id, skin, px) => `<div class="row">${today(id, skin, px)}</div>`,
  new: (id, skin, px) => `<div class="row">${views(id, skin, px)}</div>`,
  bare: (id, _, px) => `<div class="row">${views(id, null, px)}</div>`,
  fight: (id, skin) =>
    `<div class="row small"><b>new</b>${views(id, skin, FIGHT_PX)}<b>today</b>${today(id, skin, FIGHT_PX)}</div>`,
  wardrobe: (id, skin) =>
    `<div class="row small wrap">${CHAMPION_SKINS.filter(
      (s) => s.champion === id && s.id !== skin && tailoredFor(s.id),
    )
      .map(
        (s) =>
          `<div>${views(id, s.id, FIGHT_PX)}<p>${s.id.slice(id.length + 1)}</p></div>`,
      )
      .join("")}</div>`,
};
const skinOf = (id: string) => {
  const skin = Object.keys(SINGLES).find((s) => s.startsWith(`${id}-`));
  if (!skin) throw new Error(`singles.ts: no skin for ${id}`);
  return skin;
};
await saveSheet(
  out!,
  asked!
    .split(",")
    .map((id) => {
      const skin = skinOf(id);
      return `<section><h2>${skin}</h2>${rows
        .split(",")
        .map((row) => rowOf[row]!(id as CharacterId, skin, +size))
        .join("")}</section>`;
    })
    .join(""),
  `main{padding:10px;display:grid;grid-template-columns:repeat(${process.env.ACROSS ?? 1},max-content);gap:10px 20px}h2{margin:2px 0}.small{align-items:center}.small b{font-size:13px}.wrap{flex-wrap:wrap;max-width:${+size * 3 + 20}px}.wrap div{display:flex;flex-wrap:wrap;width:${FIGHT_PX * 3}px}.wrap p{font-size:12px;margin:0}`,
);
