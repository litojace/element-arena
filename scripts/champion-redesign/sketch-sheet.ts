// The sketches: today's champion beside three directions, front view, with
// each one's black silhouette at battle size.
//   npx tsx scripts/champion-redesign/sketch-sheet.ts <out.png>
import type { CharacterId } from "@arena/shared";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { picture, saveSheet } from "./sheet";
import * as terradon from "./sketches/terradon";
import * as sunbara from "./sketches/sunbara";
import * as glacelle from "./sketches/glacelle";

const out = process.argv[2];
const SKETCHES: [CharacterId, string, [string, Redesign][]][] = [
  [
    "terradon",
    "Terradon",
    [
      ["A · Carries a mountain", terradon.mountain],
      ["B · Canyon mesa", terradon.mesa],
      ["C · Boulder hood", terradon.hood],
    ],
  ],
  [
    "sunbara",
    "Sunbara",
    [
      ["A · Lit by its own sun", sunbara.sunlit],
      ["B · Sunrise on its back", sunbara.sunrise],
      ["C · Fresh from the spa", sunbara.spa],
    ],
  ],
  [
    "glacelle",
    "Glacelle",
    [
      ["A · The swimmer", glacelle.swimmer],
      ["B · Frost bloom gown", glacelle.bloom],
      ["C · Cut gem", glacelle.shard],
    ],
  ],
];
/** The direction finished for each champion: its index in the list. */
const CHOSEN = 0;
const WHY: Partial<Record<CharacterId, string>> = {
  terradon:
    "A: a mountain at a glance, and the sprout grows in its valley. B reads as a building, C as a hat, and C hides the head its 28 skins sit on.",
  sunbara:
    "A: the coat is lit by the yuzu, so it is the light. B is loud where it should be calm and hides the court. C is a costume, not an animal.",
  glacelle:
    "A: head, body and tail are one line, and wings that size explain the float. B is a doll in a dress. C is a spaceship, cold but not alive.",
};
const cell = (
  id: CharacterId,
  label: string,
  design: Redesign | null,
  chosen: boolean,
) =>
  `<figure class="${design ? (chosen ? "chosen" : "") : "old"}"><div class="art">${picture(id, design)}</div><div class="ink">${picture(id, design, { shadow: false })}</div><figcaption>${label}${chosen ? " · CHOSEN" : ""}</figcaption></figure>`;
const rows = SKETCHES.map(
  ([id, name, list]) =>
    `<h2>${name}</h2><div class="row">${cell(id, "Today, on main", null, false)}${list.map(([label, design], i) => cell(id, label, design, i === CHOSEN)).join("")}</div><p>${WHY[id]}</p>`,
).join("");
await saveSheet(
  out,
  `<h1>Three champions, three directions each</h1><p>Quick front-view sketches drawn by the game's own renderer. Small black figure: the silhouette near battle size.</p>${rows}`,
  `figure{width:400px;height:430px}.art svg{width:400px;height:404px}.ink{position:absolute;right:6px;bottom:30px;width:80px}
   figure.chosen{outline:6px solid #ffc31f;outline-offset:-6px}`,
);
