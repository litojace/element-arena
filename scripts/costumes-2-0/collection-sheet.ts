// A whole collection on one sheet: each champion's costume from the front, the
// side and the back, and below them at battle size beside its Hồn Việt, so
// that two Legendaries of one champion never read as the same costume.
//   COLLECTION=<id> npx tsx scripts/costumes-2-0/collection-sheet.ts <out.png>
// CHAMPIONS=<id,…> for some of them.
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";
import { COLLECTION } from "./champions";

// The sheet is for a review: what waits for its yes is shown as it will be.
offerWaiting();

const VIEWS = ["down", "left", "up"] as const,
  VIEW = "-14 -26 228 222",
  SHOP_PX = 270,
  BATTLE_PX = 78,
  ACROSS = 3;
const only = process.env.CHAMPIONS?.split(",");
const skins = CHAMPION_SKINS.filter(
  ({ collection, champion }) =>
    collection === COLLECTION && (!only || only.includes(champion)),
);
if (!skins.length)
  throw new Error(
    `collection-sheet: no skin in COLLECTION=${COLLECTION}, CHAMPIONS=${only}`,
  );

const views = (id: CharacterId, skin: string, px: number) =>
  VIEWS.map(
    (dir) =>
      `<figure style="width:${px}px">${picture(id, POLISHED[id]!, {
        dir,
        look: { skin, stage: 1 },
        viewBox: VIEW,
      })}</figure>`,
  ).join("");
const card = ({ id: skin, champion, name }: (typeof skins)[number]) =>
  `<section><h2>${champion}: ${name}</h2><div class="row">${views(champion, skin, SHOP_PX)}</div>` +
  `<div class="row small">${views(champion, skin, BATTLE_PX)}<b>Hồn Việt</b>${views(champion, `${champion}-hon-viet`, BATTLE_PX)}</div></section>`;

await saveSheet(
  process.argv[2]!,
  skins.map(card).join(""),
  `main{padding:10px;display:grid;grid-template-columns:repeat(${ACROSS},max-content);gap:14px 26px}h2{margin:4px 0;text-transform:capitalize}.small{align-items:center}.small b{margin:0 8px;font-size:13px}`,
);
