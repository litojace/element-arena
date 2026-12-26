// A skin in motion on the game's own rig, today's champion beside the new
// one, front, side and back: at rest, walking, waving, casting, hit and
// celebrating. NEW_ONLY=1 leaves today's champion out.
//   npx tsx scripts/champion-redesign/skin-moves.ts <out.png> <champion> <hua-yun,moonlit-tea...>
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { FilmStep } from "../../tests/visual/harness/rig-film";
import { withHarness } from "./harness";
import { saveSheet } from "./sheet";
import { FILM_WIDTH, skinMoments, VERSIONS } from "./skin-film";

const [, , out, name, list] = process.argv;
const id = name as CharacterId;
const STEPS: FilmStep[] = [
  { move: "idle", seconds: 0.5 },
  { move: "walk", seconds: 1 },
  { move: "wave", seconds: 1.6 },
  { move: "skill3", seconds: 1.2, castMs: 650 },
  { move: "hurt", seconds: 0.6, castMs: 300 },
  { move: "victory", seconds: 2.4 },
];
/** What only that champion does, after the rest. */
const OWN: Partial<Record<CharacterId, readonly [string, FilmStep]>> = {
  terradon: ["In its shell", { move: "tucked", seconds: 0.6 }],
};
/** The moments shown (seconds in the film). */
const SHOWN: (readonly [string, number])[] = [
  ["At rest", 0.4],
  ["Walking", 1.2],
  ["Waving", 2.3],
  ["Ultimate", 3.4],
  ["Hit", 4.4],
  ["Celebrating", 5.9],
];
const own = OWN[id];
if (own) {
  STEPS.push(own[1]);
  SHOWN.push([own[0], 7.6]);
}
const versions = process.env.NEW_ONLY ? VERSIONS.slice(1) : VERSIONS;
const times = SHOWN.map(([, at]) => at);

const films: string[] = [];
await withHarness(async () => {
  for (const skin of list.split(",")) {
    const rows: string[] = [];
    for (const [label, cast] of versions) {
      const shots = (await skinMoments(id, skin, cast, STEPS, times)).map(
        (src) => `<img src="${src}" width="${FILM_WIDTH}">`,
      );
      rows.push(`<div class="row"><b>${label}</b>${shots.join("")}</div>`);
    }
    films.push(`<h2>${skin}</h2>${rows.join("")}`);
  }
});
await saveSheet(
  out,
  `<h1>${CHARACTERS[id].name}: skins in motion</h1><div class="row"><b></b>${SHOWN.map(([label]) => `<em>${label}</em>`).join("")}</div>${films.join("")}`,
  `.row{align-items:center;gap:6px;margin:0 0 6px}.row b{width:70px}em{width:${FILM_WIDTH}px;font-style:normal}`,
);
