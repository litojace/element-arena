// Direction A, the whole cast: today and new side by side, then everyone's
// new outline in solid black.
//   npx tsx scripts/champion-redesign/polished-sheet.ts <out.png>
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { sunbaraRedesign } from "../../apps/client/src/champion-redesign/sunbara";
import { POLISHED } from "./candidates";
import { picture, saveSheet } from "./sheet";

const VIEW = "-6 -26 212 222";
/** Sunbara's first sketch was the one that set the direction: it stays. */
const chosen = (id: CharacterId): Redesign =>
  id === "sunbara" ? sunbaraRedesign : Object.values(POLISHED[id]!)[0]!;
const everyone = Object.keys(CHARACTERS) as CharacterId[];
const front = (id: CharacterId, design: Redesign | null, shadow = true) =>
  `<figure>${picture(id, design, { dir: "down", viewBox: VIEW, shadow })}</figure>`;
await saveSheet(
  process.argv[2]!,
  `<h1>Champions 2.0, direction A: the whole cast</h1><p>Today on the left, new on the right, drawn by the game's own renderer.</p><div class="cast">${everyone
    .map(
      (id) =>
        `<section><div class="pair">${front(id, null)}${front(id, chosen(id))}</div><h2>${CHARACTERS[id].name}</h2></section>`,
    )
    .join(
      "",
    )}</div><h2>New, in solid black</h2><div class="ink">${everyone.map((id) => front(id, chosen(id), false)).join("")}</div>`,
  `.cast{display:grid;grid-template-columns:repeat(4,460px);gap:10px 24px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:4px}section h2{margin:4px 0 6px}.ink{display:grid;grid-template-columns:repeat(9,204px);gap:6px}.ink figure{background:#fffaf0}`,
);
