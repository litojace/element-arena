// The pictures the owner looks at, laid out from what stand.ts and
// raid-shot.ts drew:
//   npx tsx scripts/boss-redesign/sheets.ts cast <shots> <out.png> "<title>" <boss,…>
//     the painting, today's and the redesign: in the raid, front, side, back
//   npx tsx scripts/boss-redesign/sheets.ts ladder <shots> <out.png> "<title>" <boss,…>
//     its anger, phase by phase, beside gilded and Ascendant
//   npx tsx scripts/boss-redesign/sheets.ts phases <shots> <out.png> "<title>" <boss,…>
//     all of them together at phone size, today's above the redesign, phase by phase
//   npx tsx scripts/boss-redesign/sheets.ts gilded <shots> <out.png> "<title>" <boss,…>
//     each phase gilded beside not, and today's gilded, at phone size
//   npx tsx scripts/boss-redesign/sheets.ts option <shots> <out.png> "<title>" <boss,…> <look>
//     the design as it stands beside one proposed for it, in its raid and
//     turned (views/<boss>-turns-<look>.png: stand.ts, 0,45,90,135)
// The shots folder holds views/<boss>[-2.0].png (stand.ts, turned 0,90,180) and
// raid/<boss>@<rung>[-2.0].png (raid-shot.ts at 2x), close/ the same at 4x.
// The twins' views are two files, storm-twins-0 and storm-twins-1.
import { RUNG_NAMES, RUNGS, wordsOf } from "./sheet-words";
import { data, saveSheet } from "./sheet-page";

const [, , kind, shots, out, title, asked, proposed = ""] = process.argv;
const bosses = asked.split(",");
interface Framing {
  /** The boss's middle on the phone's screen (844 × 390). */
  middle: Pt;
  /** The same up close, where the horns and tails fill the picture. */
  close: Pt;
  /** How many times the phone's size it is shown up close. */
  enlarged: number;
}
type Pt = { x: number; y: number };
const FRAMING: Framing = {
  middle: { x: 440, y: 160 },
  close: { x: 446, y: 156 },
  enlarged: 4,
};
/** The bosses that stand higher, wider or lower than that. */
const FRAMED: Partial<Record<string, Framing>> = {
  tidewyrm: {
    middle: { x: 432, y: 140 },
    close: { x: 452, y: 160 },
    enlarged: 2.6,
  },
  somnara: {
    middle: { x: 444, y: 134 },
    close: { x: 441, y: 132 },
    enlarged: 3.4,
  },
  prismatail: {
    middle: { x: 440, y: 132 },
    close: { x: 441, y: 141 },
    enlarged: 3,
  },
  emberwing: {
    middle: { x: 440, y: 110 },
    close: { x: 440, y: 100 },
    enlarged: 3.2,
  },
  "storm-twins": {
    middle: { x: 458, y: 118 },
    close: { x: 458, y: 113 },
    enlarged: 2.4,
  },
};
const framingOf = (boss: string) => FRAMED[boss] ?? FRAMING;

/** The boss cut from the phone's screen, shown at `scale` times its size. */
const raid = (file: string, scale: number, middle: Pt) =>
  `<i class="raid" style="background-image:url(${data(`${shots}/${file}.png`)});background-size:${844 * scale}px auto;background-position:calc(50% - ${(middle.x - 422) * scale}px) calc(50% - ${(middle.y - 195) * scale}px)"></i>`;
/** One of the three views on a stand's strip. */
const view = (file: string, at: number) =>
  `<i class="view" style="background-size:300% auto;background-image:url(${data(`${shots}/views/${file}.png`)});background-position:${at * 50}% 62%"></i>`;
/** A pair's view: each on half the cell, cut from the middle of its own strip. */
const PAIR = { cell: 300, half: 200, up: 10 };
const pairView = (files: string[], at: number) =>
  `<div style="display:flex;height:100%;background:#a9bacb">${files.map((file) => `<i style="display:block;width:${PAIR.half}px;height:100%;background:url(${data(`${shots}/views/${file}.png`)}) ${-(at * PAIR.cell + (PAIR.cell - PAIR.half) / 2)}px ${PAIR.up}px / ${PAIR.cell * 3}px auto no-repeat"></i>`).join("")}</div>`;
const viewsOf = (boss: string, look: string, at: number) =>
  boss === "storm-twins"
    ? pairView([`${boss}-0${look}`, `${boss}-1${look}`], at)
    : view(boss + look, at);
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
    ["New", "-2.0"],
  ]
    .map(
      ([label, look]) =>
        `<div class="row">${label}</div>${cell(380, raid(`raid/${boss}@1${look}`, 2, framingOf(boss).middle))}${[0, 1, 2].map((at) => cell(380, viewsOf(boss, look, at))).join("")}`,
    )
    .join("")}
  <div class="row">Painting</div>${cell(380, `<img class="painting" src="${data(`apps/client/src/art/raid-splash/${boss}.webp`)}">`)}
  </div>`;
};
const ladder = (boss: string) => {
  const { name, ladder } = wordsOf(boss),
    rungs = RUNGS.filter((rung) => ladder[rung]);
  const row = (label: string, height: number, file: (rung: string) => string) =>
    `<div class="row">${label}</div>${rungs.map((rung) => cell(height, file(rung))).join("")}`;
  return `<h2>${name}</h2>
  <div class="grid" style="grid-template-columns:90px repeat(${rungs.length},440px);margin:6px 0 40px">
  <div></div>${heads(rungs.map((rung) => RUNG_NAMES[rung]))}
  ${row("Today, at phone size", 340, (rung) => raid(`raid/${boss}@${rung}`, 2, framingOf(boss).middle))}
  ${row("New, at phone size", 340, (rung) => raid(`raid/${boss}@${rung}-2.0`, 2, framingOf(boss).middle))}
  ${row("New, enlarged", 560, (rung) => raid(`close/${boss}@${rung}-2.0`, framingOf(boss).enlarged, framingOf(boss).close))}
  <div></div>${rungs.map((rung) => `<div class="words">${ladder[rung]}</div>`).join("")}
  </div>`;
};
/** Both looks at one rung of a boss's ladder, at phone size. */
const LOOKS = [
  ["Today", ""],
  ["New", "-2.0"],
];
const onPhone = (boss: string, rung: string, look: string) =>
  cell(330, raid(`raid/${boss}@${rung}${look}`, 2, framingOf(boss).middle));
const COLUMN = 400;
const table = (columns: string[], rows: string[]) =>
  `<div class="grid" style="grid-template-columns:120px repeat(${columns.length},${COLUMN}px)"><div></div>${heads(columns)}${rows.join("")}</div>`;
const CHAPTERS = ["1", "2", "3"];
const phases = () =>
  table(
    bosses.map((boss) => wordsOf(boss).name),
    CHAPTERS.flatMap((phase) =>
      LOOKS.map(
        ([label, look]) =>
          `<div class="row">Phase ${phase}<br>${label}</div>${bosses.map((boss) => onPhone(boss, phase, look)).join("")}`,
      ),
    ),
  );
const gilded = () =>
  table(
    [
      ...CHAPTERS.flatMap((phase) => [
        `Phase ${phase}`,
        `Phase ${phase}, gilded`,
      ]),
      "Today's gilded, phase 3",
    ],
    bosses.map(
      (boss) =>
        `<div class="row">${wordsOf(boss).name}</div>${CHAPTERS.flatMap(
          (phase) => [phase, `${phase}gilded`],
        )
          .map((rung) => onPhone(boss, rung, "-2.0"))
          .join("")}${onPhone(boss, "3gilded", "")}`,
    ),
  );
const option = (boss: string) =>
  [
    ["As it stands", "2.0"],
    ["Proposed", proposed],
  ]
    .map(
      ([label, look]) =>
        `<h2>${label}</h2><div style="display:flex;gap:10px;margin:6px 0 26px;height:360px">
  ${["1", "3"].map((phase) => `<div style="width:400px">${raid(`raid/${boss}@${phase}-${look}`, 2, framingOf(boss).middle)}</div>`).join("")}
  <img style="height:100%" src="${data(`${shots}/views/${boss}-turns-${look}.png`)}"></div>`,
    )
    .join("");
const each = (of: (boss: string) => string) => () => bosses.map(of).join("");
const ON_PHONE =
  "All cut from real raids at 844 × 390, at the phone's own pixels.";
const SHEETS: Record<string, { width: number; lead: string; body(): string }> =
  {
    phases: {
      width: 192 + bosses.length * (COLUMN + 10),
      lead: ON_PHONE,
      body: phases,
    },
    option: {
      width: 2342,
      lead: "Left: cut from real raids at 844 × 390, phases 1 and 3, the phone's own pixels. Right: the same drawing enlarged on a plain ground.",
      body: each(option),
    },
    gilded: {
      width: 192 + 7 * (COLUMN + 10),
      lead: ON_PHONE,
      body: gilded,
    },
    cast: {
      width: 1922,
      lead: "All drawn by the game. In the raid: cut from a real raid at 844 × 390. Front, side and back: the same drawing enlarged on a plain ground.",
      body: each(cast),
    },
    ladder: {
      width: 2412,
      lead: "All cut from real raids at 844 × 390. Top two rows: the phone's own pixels. Below: the same raid, enlarged.",
      body: each(ladder),
    },
  };
const sheet = SHEETS[kind];
if (!sheet)
  throw Error(`no sheet "${kind}": one of ${Object.keys(SHEETS).join(", ")}`);
await saveSheet(
  out,
  sheet.width,
  `<h1>${title}</h1><p class="lead">${sheet.lead}</p>${sheet.body()}`,
  `.row{align-self:center;font-weight:700}`,
);
