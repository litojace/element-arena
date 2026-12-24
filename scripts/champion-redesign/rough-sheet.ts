// Champions 2.0: today's champion beside its rough directions, each with its
// solid black outline near battle size.
//   npx tsx scripts/champion-redesign/rough-sheet.ts <out.png> [champion,champion,…]
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { ROUGHS } from "./sketches/rough";
import { picture, saveSheet } from "./sheet";

const [, , out, only] = process.argv;
const VIEW = "14 -10 172 200";
const ids = (only?.split(",") ?? Object.keys(ROUGHS)) as CharacterId[];
const cell = (art: string, ink: string, caption: string, kind = "") =>
  `<div class="${kind}"><figure>${art}<div class="ink">${ink}</div></figure>${caption}</div>`;
const rows = ids
  .map((id) => {
    const today = (shadow: boolean) =>
      picture(id, null, { viewBox: VIEW, shadow });
    return `<h2>${CHARACTERS[id].name}</h2><div class="row">${cell(today(true), today(false), "<b>Today</b>")}${ROUGHS[
      id
    ]!.map(({ name, why, chosen, art }) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW}">${art}</svg>`;
      return cell(
        svg,
        svg,
        `<b>${name}${chosen ? " · CHOSEN" : ""}</b><br>${why}`,
        chosen ? "chosen" : "",
      );
    }).join("")}</div>`;
  })
  .join("");
await saveSheet(
  out,
  `<h1>Rough directions</h1><p>Flat shapes only, to choose an outline and an idea.</p>${rows}`,
  `.row>div{width:270px;font-size:15px}figure{height:314px}.ink{position:absolute;right:4px;top:4px;width:58px}
  .chosen figure{outline:5px solid #ffc31f;outline-offset:-5px}`,
);
