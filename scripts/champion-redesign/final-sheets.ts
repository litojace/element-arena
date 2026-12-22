// The labeled sheets for the owner, all drawn by the game's renderer.
//   npx tsx scripts/champion-redesign/final-sheets.ts <outDir>
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import { MOODS } from "../../apps/client/src/creature-design";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { picture, saveSheet } from "./sheet";

const [, , out] = process.argv;
const VIEW = "-14 -26 228 222";
const VIEWS = [
  ["down", "front"],
  ["left", "side"],
  ["up", "back"],
] as const;
const name = (id: CharacterId) => CHARACTERS[id].name;
const cell = (art: string, caption: string, width: number, kind = "") =>
  `<figure class="${kind}" style="width:${width}px">${art}<figcaption>${caption}</figcaption></figure>`;

/** One champion, today's above the new one, in the three views. */
async function comparison(id: CharacterId, design: Redesign, idea: string) {
  const row = (now: boolean) =>
    `<div class="row">${VIEWS.map(([dir, view]) =>
      cell(
        picture(id, now ? null : design, { dir, viewBox: VIEW }),
        `${now ? "Today (main)" : "New (demo)"}, ${view}`,
        520,
      ),
    ).join("")}</div>`;
  const faces = (["normal", ...MOODS] as const)
    .map(
      (mood) =>
        `<div class="mood">${cell(picture(id, design, { mood, viewBox: "30 -14 140 150" }), "", 250)}${mood}</div>`,
    )
    .join("");
  await saveSheet(
    `${out}/compare-${id}.png`,
    `<h1>${name(id)}</h1><p>${idea}</p>${row(true)}${row(false)}<h2>New, every expression the game uses</h2><div class="row">${faces}</div>`,
    ".mood{text-align:center}",
  );
}

/** All 18 together, then the same in solid black. */
async function lineup() {
  const ids = Object.keys(CHARACTERS) as CharacterId[];
  const grid = (ink: boolean, redesigned: boolean, dir: "down" | "left") =>
    `<div class="lineup${ink ? " ink" : ""}">${ids
      .map((id) => {
        const design = REDESIGNS[id];
        return `<figure class="${design ? "ours" : ""}">${picture(
          id,
          redesigned && design ? design : null,
          { dir, shadow: !ink, viewBox: VIEW },
        )}<b>${name(id)}</b></figure>`;
      })
      .join("")}</div>`;
  const css = `.lineup{display:grid;grid-template-columns:repeat(9,176px);gap:8px;margin-bottom:12px}
.lineup b{display:block;text-align:center;padding:3px 0 5px;background:#efe6d2;font-size:15px}.lineup .ours b{background:#141414;color:#efe6d2}
.ink figure{background:#fffaf0}`;
  await saveSheet(
    `${out}/lineup.png`,
    `<h1>The new three among the other fifteen</h1><p>The new ones have a black name bar. Everyone is drawn by the game at one scale.</p>${grid(false, true, "down")}<h2>Today, for comparison</h2>${grid(false, false, "down")}`,
    css,
  );
  await saveSheet(
    `${out}/silhouettes.png`,
    `<h1>Solid black: who is who?</h1><h2>New, front</h2>${grid(true, true, "down")}<h2>New, side</h2>${grid(true, true, "left")}<h2>Today, front</h2>${grid(true, false, "down")}`,
    css,
  );
}

const IDEAS: [CharacterId, string][] = [
  ["terradon", "The idea: a tortoise that carries a mountain."],
  [
    "sunbara",
    "The idea: a capybara lit by its own sun, cream at the crown, ember at the feet.",
  ],
  [
    "glacelle",
    "The idea: a sea angel of ice, one line from head to tail, with a warm heart inside.",
  ],
];
await Promise.all([
  ...IDEAS.map(([id, idea]) => comparison(id, REDESIGNS[id]!, idea)),
  lineup(),
]);
