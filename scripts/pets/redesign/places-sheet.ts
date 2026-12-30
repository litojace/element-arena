// The Classics in one real screen, today, A and B beside each other, from the
// pictures places.spec.ts took into <folder>/{classic,A,B}:
//   npx tsx scripts/pets/redesign/places-sheet.ts <folder> <place> <out.png>
// <place> is lobby, battle or shop. FULL=1 the whole screens, not the crops;
// FRAME=1 which crop.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { saveSheet } from "../../champion-redesign/sheet";
import { CASTS, CLASSICS } from "./drawn";

const [, , folder = ".", place = "lobby", out = "places.png"] = process.argv;
const TITLE: Record<string, string> = {
  lobby: "Lobby",
  battle: "A fight",
  shop: "Shop, Pets",
};
const full = Boolean(process.env.FULL);
const shot = full ? "full" : `f${process.env.FRAME ?? 1}`;
const picture = (cast: string, skin: string) =>
  `data:image/png;base64,${readFileSync(join(folder, cast, place, `${skin}-${shot}.png`)).toString("base64")}`;
await saveSheet(
  out,
  `<h1>${TITLE[place] ?? place}</h1>` +
    CLASSICS.map(
      (skin) =>
        `<div class="row">${CASTS.map(
          ([cast, name]) =>
            `<figure><img src="${picture(cast, skin.id)}"><b>${name}</b></figure>`,
        ).join("")}</div>`,
    ).join(""),
  `img{display:block;width:${full ? 844 : 420}px}figure b{position:absolute;left:10px;${full ? "bottom" : "top"}:8px;font:400 26px/1.3 Anton;background:#141414;color:#efe6d2;padding:0 12px}`,
);
