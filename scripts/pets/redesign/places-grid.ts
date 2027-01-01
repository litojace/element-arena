// Many looks in one real screen, from the pictures places.spec.ts took into
// <folder>/<place>, a card each:
//   npx tsx scripts/pets/redesign/places-grid.ts <folder> <place> <out.png> <skin,skin,...>
// COLS=7 cards a row, SIZE=250 a card's width, FRAME=1 which crop.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PET_SKIN_BY_ID } from "../../../packages/shared/src/pets";
import { saveSheet } from "../../champion-redesign/sheet";

const [, , folder = ".", place = "lobby", out = "grid.png", ids = ""] =
  process.argv;
const SIZE = Number(process.env.SIZE ?? 250);
const cards = ids.split(",").map((id) => {
  const file = join(folder, place, `${id}-f${process.env.FRAME ?? 1}.png`);
  const picture = readFileSync(file).toString("base64");
  return `<figure><img src="data:image/png;base64,${picture}"><b>${PET_SKIN_BY_ID[id]!.name}</b></figure>`;
});
await saveSheet(
  out,
  `<div class="grid">${cards.join("")}</div>`,
  `.grid{display:grid;grid-template-columns:repeat(${process.env.COLS ?? 7},${SIZE}px);gap:6px}
img{display:block;width:${SIZE}px}figure b{position:absolute;left:6px;top:6px;font:400 17px/1.3 Anton;background:#141414;color:#efe6d2;padding:0 8px}`,
);
