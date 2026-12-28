// A costume as it was beside the tailored one, front, side and back, drawn by
// the game's own renderer.
//   npx tsx scripts/costumes-2-0/before-after.ts <out.png> <champion> [viewBox] [px per view] [before: 1|0]
// COLLECTION=<id> another collection than Hồn Việt, STAGE=3 a skin at its last stage.
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { picture, saveSheet } from "../champion-redesign/sheet";
import { costumeOf } from "./champions";

offerWaiting();

const [, , out, name, viewBox = "-8 -22 216 214", size = "560", before = "1"] =
  process.argv;
const id = name as CharacterId,
  skin = costumeOf(id);
const row = (before: boolean) => {
  previewUntailored(skin, before);
  const views = (["down", "left", "up"] as const)
    .map(
      (dir) =>
        `<figure style="width:${size}px">${picture(id, POLISHED[id]!, {
          dir,
          look: { skin, stage: Number(process.env.STAGE ?? 1) },
          viewBox,
        })}</figure>`,
    )
    .join("");
  previewUntailored(skin, false);
  return `<h2>${before ? "Before" : "Now"}</h2><div class="row">${views}</div>`;
};
void saveSheet(
  out,
  (before === "1" ? row(true) : "") + row(false),
  "main{padding:10px}h2{margin:4px 0}",
);
