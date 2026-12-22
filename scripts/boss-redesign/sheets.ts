// The pictures the owner looks at, laid out from what stand.ts and
// raid-shot.ts drew:
//   npx tsx scripts/boss-redesign/sheets.ts cast <shots> <out.png> "<title>" <boss,…>
//     the painting, today's and the redesign: in the raid, front, side, back
//   npx tsx scripts/boss-redesign/sheets.ts ladder <shots> <out.png> "<title>" <boss,…>
//     its anger, phase by phase, beside gilded and Ascendant
// The shots folder holds views/<boss>[-a].png (stand.ts, turned 0,90,180) and
// raid/<boss>@<rung>[-a].png (raid-shot.ts at 2x), close/ the same at 4x.
import { RUNG_NAMES, RUNGS, wordsOf } from "./sheet-words";
import { data, saveSheet } from "./sheet-page";

const [, , kind, shots, out, title, asked] = process.argv;
const bosses = asked.split(",");
/** Where the boss's middle is on the phone's screen (844 × 390). */
const MIDDLE = { x: 440, y: 160 };
/** The same up close, where the horns and tails fill the picture. */
const CLOSE = { x: 446, y: 156 };

/** The boss cut from the phone's screen; `scale`: the screenshot's own. */
const raid = (file: string, scale: number, middle = MIDDLE) =>
  `<i class="raid" style="background-image:url(${data(`${shots}/${file}.png`)});background-position:calc(50% - ${(middle.x - 422) * scale}px) calc(50% - ${(middle.y - 195) * scale}px)"></i>`;
/** One of the three views on a stand's strip. */
const view = (file: string, at: number) =>
  `<i class="view" style="background-size:300% auto;background-image:url(${data(`${shots}/views/${file}.png`)});background-position:${at * 50}% 62%"></i>`;
const cell = (height: number, inside: string) =>
  `<div style="height:${height}px">${inside}</div>`;
const heads = (names: string[]) =>
  names.map((name) => `<div class="head">${name}</div>`).join("");

const cast = (boss: string) => {
  const { name, design } = wordsOf(boss);
  return `<h2>${name}</h2><p class="words">${design}</p>
  <div class="grid" style="grid-template-columns:90px 520px repeat(3,400px);margin-bottom:40px">
  <div></div>${heads(["In its raid, at the phone's own pixels", "Front", "Side", "Back"])}
  ${[
    ["Today", ""],
    ["New", "-a"],
  ]
    .map(
      ([label, look]) =>
        `<div class="row">${label}</div>${cell(380, raid(`raid/${boss}@1${look}`, 2))}${[0, 1, 2].map((at) => cell(380, view(boss + look, at))).join("")}`,
    )
    .join("")}
  <div class="row">Painting</div>${cell(380, `<img class="painting" src="${data(`apps/client/src/art/raid-splash/${boss}.webp`)}">`)}
  </div>`;
};
const ladder = (boss: string) => {
  const { name, ladder } = wordsOf(boss);
  const row = (label: string, height: number, file: (rung: string) => string) =>
    `<div class="row">${label}</div>${RUNGS.map((rung) => cell(height, file(rung))).join("")}`;
  return `<h2>${name}</h2>
  <div class="grid" style="grid-template-columns:90px repeat(5,440px);margin:6px 0 40px">
  <div></div>${heads(RUNGS.map((rung) => RUNG_NAMES[rung]))}
  ${row("Today, at phone size", 340, (rung) => raid(`raid/${boss}@${rung}`, 2))}
  ${row("New, at phone size", 340, (rung) => raid(`raid/${boss}@${rung}-a`, 2))}
  ${row("New, enlarged", 560, (rung) => raid(`close/${boss}@${rung}-a`, 4, CLOSE))}
  <div></div>${RUNGS.map((rung) => `<div class="words">${ladder[rung]}</div>`).join("")}
  </div>`;
};
const SHEETS: Record<
  string,
  { width: number; lead: string; of(boss: string): string }
> = {
  cast: {
    width: 1922,
    lead: "All drawn by the game. In the raid: cut from a real raid at 844 × 390. Front, side and back: the same drawing enlarged on a plain ground.",
    of: cast,
  },
  ladder: {
    width: 2412,
    lead: "All cut from real raids at 844 × 390. Top two rows: the phone's own pixels. Below: the same raid, twice as large.",
    of: ladder,
  },
};
const sheet = SHEETS[kind];
if (!sheet)
  throw Error(`no sheet "${kind}": one of ${Object.keys(SHEETS).join(", ")}`);
await saveSheet(
  out,
  sheet.width,
  `<h1>${title}</h1><p class="lead">${sheet.lead}</p>${bosses.map(sheet.of).join("")}`,
  `.row{align-self:center;font-weight:700}`,
);
