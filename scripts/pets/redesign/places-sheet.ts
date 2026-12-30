// The Classics in one real screen, version 1's and the new ones beside each other, from the
// pictures places.spec.ts took into <folder>/{classic,new}:
//   npx tsx scripts/pets/redesign/places-sheet.ts <folder> <place> <out.png>
// <place> is lobby, battle or shop. FULL=1 the whole screens, not the crops;
// FRAME=1 which crop, SPECIES=shellkin one of them, CASTS as in drawn.ts,
// CROP=200,160,260,190 (x, y, width, height, CSS px) that part of each whole
// screen, to compare sizes: the crops are each zoomed to their pet.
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
const crop = process.env.CROP?.split(",").map(Number) as
  [number, number, number, number] | undefined;
const full = Boolean(process.env.FULL ?? crop);
const shot = full ? "full" : `f${process.env.FRAME ?? 1}`;
/** The width a picture is shown at, and how much a cropped screen is enlarged. */
const WIDTH = full && !crop ? 844 : 420;
const zoom = crop ? WIDTH / crop[2] : 1;
const picture = (cast: string, skin: string) =>
  `data:image/png;base64,${readFileSync(join(folder, cast, place, `${skin}-${shot}.png`)).toString("base64")}`;
await saveSheet(
  out,
  `<h1>${TITLE[place] ?? place}</h1>` +
    CLASSICS.filter(
      ({ species }) => (process.env.SPECIES ?? species) === species,
    )
      .map(
        (skin) =>
          `<div class="row">${CASTS.map(
            ([cast, name]) =>
              `<figure><img src="${picture(cast, skin.id)}"><b>${name}</b></figure>`,
          ).join("")}</div>`,
      )
      .join(""),
  `img{display:block;${crop ? `margin:${-crop[1] * zoom}px 0 0 ${-crop[0] * zoom}px;width:${844 * zoom}px` : `width:${WIDTH}px`}}${crop ? `figure{width:${WIDTH}px;height:${crop[3] * zoom}px;overflow:hidden}` : ""}figure b{position:absolute;left:10px;${full && !crop ? "bottom" : "top"}:8px;font:400 26px/1.3 Anton;background:#141414;color:#efe6d2;padding:0 12px}`,
);
