// A costume as it was beside its tailored directions, front, side and back, drawn
// by the game's own renderer.
//   npx tsx scripts/costumes-2-0/directions.ts <out.png> <champion> [a,b] [viewBox] [px per view] [before: 1|0]
// STAGE=3 a skin at its last stage.
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  previewTailored,
  type Asked,
  type Direction,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { picture, saveSheet } from "../champion-redesign/sheet";

const [
  ,
  ,
  out,
  name,
  asked = "a,b",
  viewBox = "-8 -22 216 214",
  size = "560",
  before = "1",
] = process.argv;
const id = name as CharacterId,
  skin = `${id}-hon-viet`;
const LABEL: Record<string, string> = {
  untailored: "Before",
  a: "Direction A",
  b: "Direction B",
};
const row = (direction: Asked) => {
  previewTailored(skin, direction);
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
  previewTailored(skin, null);
  return `<h2>${LABEL[direction]}</h2><div class="row">${views}</div>`;
};
void saveSheet(
  out,
  (before === "1" ? row("untailored") : "") +
    asked
      .split(",")
      .map((d) => row(d as Direction))
      .join(""),
  "main{padding:10px}h2{margin:4px 0}",
);
