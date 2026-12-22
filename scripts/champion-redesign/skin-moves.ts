// A skin in motion on the game's own rig, today's champion beside the new
// one, front, side and back: at rest, waving, casting and celebrating.
//   npx tsx scripts/champion-redesign/skin-moves.ts <out.png> <champion> <skin,skin...>
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { FilmStep } from "../../tests/visual/harness/rig-film";
import { withHarness } from "./harness";
import { saveSheet } from "./sheet";
import { FILM_WIDTH, skinMoments, VERSIONS } from "./skin-film";

const [, , out, name, list] = process.argv;
const id = name as CharacterId;
const STEPS: FilmStep[] = [
  { move: "idle", seconds: 0.5 },
  { move: "wave", seconds: 1.6 },
  { move: "skill3", seconds: 1.2, castMs: 650 },
  { move: "victory", seconds: 2.4 },
];
/** The moments shown (seconds in the film). */
const SHOWN = [
  ["At rest", 0.4],
  ["Waving", 1.3],
  ["Ultimate", 2.4],
  ["Celebrating", 4.3],
] as const;
const times = SHOWN.map(([, at]) => at);

const films: string[] = [];
await withHarness(async () => {
  for (const skin of list.split(",")) {
    const rows: string[] = [];
    for (const [label, cast] of VERSIONS) {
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
