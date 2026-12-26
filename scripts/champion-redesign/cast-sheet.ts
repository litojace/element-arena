// Champions 2.0: the cast in three views, today above and new below, each with
// its idea; then everyone in solid black, front and side.
//   npx tsx scripts/champion-redesign/cast-sheet.ts <outDir> [champion,champion,…]
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { IDEAS } from "./ideas";
import { picture, saveSheet } from "./sheet";

const [, , out, only] = process.argv;
const VIEW = "-6 -26 212 222";
const VIEWS = ["down", "left", "up"] as const;
const everyone = Object.keys(CHARACTERS) as CharacterId[];
const drawn = (
  (only?.split(",") as CharacterId[] | undefined) ?? everyone
).filter((id) => REDESIGNS[id]);

const card = (id: CharacterId) => {
  const row = (isNew: boolean) =>
    `<div class="views"><i>${isNew ? "New" : "Today"}</i>${VIEWS.map(
      (dir) =>
        `<figure>${picture(id, isNew ? REDESIGNS[id]! : null, { dir, viewBox: VIEW })}</figure>`,
    ).join("")}</div>`;
  return `<section>${row(false)}${row(true)}<h2>${CHARACTERS[id].name}</h2><p>${IDEAS[id]}</p></section>`;
};
await saveSheet(
  `${out}/cast.png`,
  `<h1>Champions 2.0: ${drawn.length} of ${everyone.length}</h1><p>Sketches, drawn by the game's own renderer. Front, side, back.</p><div class="cast">${drawn.map(card).join("")}</div>`,
  `.cast{display:grid;grid-template-columns:repeat(3,620px);gap:26px 22px}.views{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:4px;position:relative}
.views i{position:absolute;left:0;bottom:0;z-index:1;background:#141414;color:#efe6d2;font-style:normal;padding:2px 8px;font-size:15px}section h2{margin:6px 0 0}section p{margin:0}`,
);

const black = (dir: "down" | "left", isNew: boolean) =>
  `<div class="ink">${everyone
    .map(
      (id) =>
        `<figure>${picture(id, (isNew && REDESIGNS[id]) || null, { dir, shadow: false, viewBox: VIEW })}<b class="${isNew && REDESIGNS[id] ? "new" : ""}">${CHARACTERS[id].name}</b></figure>`,
    )
    .join("")}</div>`;
await saveSheet(
  `${out}/cast-black.png`,
  `<h1>Solid black: who is who?</h1><p>A black name bar marks a new design.</p><h2>New, front</h2>${black("down", true)}<h2>New, side</h2>${black("left", true)}<h2>Today, front</h2>${black("down", false)}<h2>Today, side</h2>${black("left", false)}`,
  `.ink{display:grid;grid-template-columns:repeat(9,150px);gap:8px}.ink figure{background:#fffaf0}.ink b{display:block;text-align:center;font-size:14px;padding:3px 0;background:#efe6d2;color:#141414}.ink b.new{background:#141414;color:#efe6d2}`,
);
