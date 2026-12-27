/**
 * "Find your main": the 18 champions for somebody who has never seen the
 * game. All of them together, then six questions of three champions each,
 * then all their names. Every line is one of that champion's own moves or
 * its numbers (packages/shared); `true` in `because` is checked before a
 * picture is written.
 */
import {
  CHARACTERS,
  FIGHTER_IDS,
  type CharacterId,
} from "../../../packages/shared/src/index";
import { token } from "../../tiktok/tokens";
import type { Figures } from "./figures";
import { PLAY_FREE, slide } from "./look";

/** A question's " / " is its line break. Who, what a stranger should know, and the words in its kit that say so. */
type Pick = [who: CharacterId, line: string, because: RegExp];
export const QUESTIONS: [question: string, picks: Pick[]][] = [
  [
    "Keep your / distance?",
    [
      ["voltkit", "Quick bolts, / then glides / away.", /you glide/],
      [
        "halcyra",
        "Longest reach / in the arena.",
        /Longest reach in the arena/,
      ],
      ["pyranda", "Lobs hot / chestnuts / over walls.", /chestnut over walls/],
    ],
  ],
  [
    "Get up / close?",
    [
      ["astrabun", "Teleports in, / mallet first.", /Teleport toward your aim/],
      [
        "cindrake",
        "Hits hardest / right in / your face.",
        /hits hardest up close/,
      ],
      ["wombolder", "Bulldozes in, / rump and all.", /Bulldozes in/],
    ],
  ],
  [
    "Now you / see me?",
    [
      ["shadopus", "Vanishes in / its own ink.", /vanishes in its own ink/],
      [
        "pangrove",
        "Digs under. / Pops up / below you.",
        /burst up beneath you/,
      ],
      ["tidefin", "Leaves a / double and / darts off.", /Leave a double/],
    ],
  ],
  [
    "Hard to / knock out?",
    [
      [
        "terradon",
        "Tucks in. / Shots bounce / back.",
        /bounce 40% of shots back/,
      ],
      ["sunbara", "Most health. / Heals its / friends.", /heals allies inside/],
      ["auralynx", "Guards, then / sends shots / back.", /35% bounces back/],
    ],
  ],
  [
    "Slow it / all down?",
    [
      ["glacelle", "Freezes you / solid. / Very sorry.", /freezes you solid/],
      ["mossloth", "Slows time / itself. Lazily.", /slows time itself/],
      ["mystowl", "Turns your / steps / backward.", /their movement reversed/],
    ],
  ],
  [
    "Nobody / gets away?",
    [
      ["coilemur", "Its tail / yanks you / right back.", /yanks it back/],
      ["duskveil", "Its shadow / grabs hold / of you.", /Your shadow binds/],
      ["lumoth", "Its flare / pulls you in.", /draws nearby enemies in/],
    ],
  ],
];

/** Everybody once, and every line in its champion's own kit. */
export function assertTrue() {
  const picks = QUESTIONS.flatMap(([, p]) => p);
  const missing = FIGHTER_IDS.filter((id) => !picks.some(([p]) => p === id));
  if (missing.length || picks.length !== FIGHTER_IDS.length)
    throw new Error(`find your main: not everybody once (${missing})`);
  for (const [id, line, because] of picks) {
    const c = CHARACTERS[id];
    const kit = [c.description, ...c.skills.map((s) => s.description)].join(
      " ",
    );
    if (!because.test(kit))
      throw new Error(`find your main: ${id}'s kit no longer says "${line}"`);
  }
  const healthiest = [...FIGHTER_IDS].sort(
    (a, b) => CHARACTERS[b].health - CHARACTERS[a].health,
  )[0];
  if (healthiest !== "sunbara")
    throw new Error(`find your main: ${healthiest} has the most health now`);
}

const color = (id: CharacterId) =>
  token(`--el-${CHARACTERS[id].element.toLowerCase()}` as `--${string}`);

/** Drawn `scale` of its painted size, its feet at the box's foot. */
const standing = (f: Figures[string], scale: number) =>
  `<img class="fig" src="${f.src}" style="width:${f.width * scale}px;height:${f.height * scale}px">`;

/** The group photo: wide and slim ones share each row, so all have room. */
const ROWS: CharacterId[][] = [
  ["halcyra", "mystowl", "pyranda", "voltkit", "duskveil", "auralynx"],
  ["glacelle", "wombolder", "lumoth", "mossloth", "coilemur", "pangrove"],
  ["cindrake", "astrabun", "tidefin", "terradon", "sunbara", "shadopus"],
];

function cover(all: Figures, of: number) {
  const rows = ROWS.map(
    (who) =>
      `<div class="stand">${who
        .map((id) => `<span class="one">${standing(all[id], 0.206)}</span>`)
        .join("")}</div>`,
  ).join("");
  return slide(
    1,
    of,
    `<h1>Find your main</h1><p class="ask">${FIGHTER_IDS.length} champions, ${QUESTIONS.length} questions. Swipe →</p><div class="group">${rows}</div>`,
    `.page { gap: 8px; bottom: 44px; } h1 { font-size: 150px; text-align: center; white-space: nowrap; }
.group { flex: 1; min-height: 0; margin: 0 -8px; display: flex; flex-direction: column; justify-content: space-evenly; }
.stand { display: flex; justify-content: space-between; align-items: flex-end; }
.one { position: relative; display: flex; justify-content: center; padding-bottom: 6px; }
.one::before { content: ""; position: absolute; bottom: -4px; width: 66%; height: 20px; border-radius: 50%; background: rgba(13, 13, 15, 0.45); }
.fig { position: relative; display: block; flex: none; }
.ask { text-align: center; font-size: 42px; font-weight: 700; }`,
  );
}

function question(all: Figures, n: number, of: number) {
  const [ask, picks] = QUESTIONS[n];
  const cards = picks
    .map(([id, line]) => {
      const c = CHARACTERS[id];
      return `<section style="--el:${color(id)}"><div class="field">${standing(all[id], 0.35)}</div><div class="words"><h2>${c.name}</h2><span class="tag">${c.element}</span><p>${line.replaceAll(" / ", "<br>")}</p></div></section>`;
    })
    .join("");
  return slide(
    n + 2,
    of,
    `<h1>${ask.replace(" / ", "<br>")}</h1><div class="cards">${cards}</div>`,
    `.page { justify-content: space-between; gap: 20px; } h1 { font-size: 134px; }
.cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
section { display: flex; flex-direction: column; background: var(--ink); border: 6px solid var(--ink); box-shadow: 10px 10px 0 var(--ink); }
.field { height: 446px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 46px; position: relative; background: radial-gradient(circle, rgba(13,13,15,.14) 2.6px, transparent 3.4px) 0 0 / 18px 18px, var(--el); }
.field::before { content: ""; position: absolute; bottom: 34px; width: 64%; height: 26px; border-radius: 50%; background: rgba(13, 13, 15, 0.32); }
.fig { position: relative; }
.words { height: 316px; padding: 24px 18px 0; display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
h2 { font: 400 54px/1.12 Anton; text-transform: uppercase; }
.tag { background: var(--el); color: var(--ink); font: 800 26px/1 Archivo; text-transform: uppercase; letter-spacing: .04em; padding: 8px 12px; }
.words p { font-size: 38px; line-height: 1.25; white-space: nowrap; }`,
  );
}

function names(all: Figures, of: number) {
  const grid = QUESTIONS.flatMap(([, p]) => p)
    .map(
      ([id]) =>
        `<figure style="--el:${color(id)}"><span>${standing(all[id], 0.13)}</span><figcaption>${CHARACTERS[id].name}</figcaption></figure>`,
    )
    .join("");
  return slide(
    of,
    of,
    `<h1>Who's your main?</h1><div class="grid">${grid}</div><p class="ask">Tell us in the comments.</p>${PLAY_FREE}`,
    `.page { gap: 18px; } h1 { font-size: 116px; white-space: nowrap; }
.ask { font-size: 40px; text-align: center; }
.grid { flex: 1; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 18px 12px; align-content: center; margin: 0 -22px; }
figure { display: flex; flex-direction: column; gap: 10px; align-items: center; }
figure span { width: 100%; height: 168px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 12px; background: var(--el); border: 4px solid var(--ink); box-shadow: 6px 6px 0 var(--ink); }
figcaption { font: 400 33px/1.12 Anton; text-transform: uppercase; }`,
  );
}

export function findYourMain(all: Figures): string[] {
  assertTrue();
  const of = QUESTIONS.length + 2;
  return [
    cover(all, of),
    ...QUESTIONS.map((_, n) => question(all, n, of)),
    names(all, of),
  ];
}
