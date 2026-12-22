// A skin in motion on the game's own rig, today's champion beside the new
// one, front, side and back: at rest, waving, casting and celebrating.
//   npx tsx scripts/champion-redesign/skin-moves.ts <out.png> <champion> <skin,skin...>
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { FilmStep } from "../../tests/visual/harness/rig-film";
import { FPS, filmRig } from "./film-rig";
import { withHarness } from "./harness";
import { saveSheet } from "./sheet";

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
const VERSIONS = [
  ["Today", null],
  ["New", "polished"],
] as const;
const CELL = { width: 260, height: 290 };

const dir = mkdtempSync(join(tmpdir(), "skin-moves-"));
try {
  const films: string[] = [];
  await withHarness(async () => {
    for (const skin of list.split(",")) {
      const rows: string[] = [];
      for (const [label, cast] of VERSIONS) {
        const file = join(dir, `${skin}-${label}`);
        await filmRig(file, cast, id, ["down", "left", "up"], STEPS, {
          cell: CELL,
          scale: 2.4,
          background: "#a9bacb",
          ground: 0x7f90a1,
          skin: `${id}-${skin}`,
        });
        const shots = SHOWN.map(([, at]) => {
          const frame = String(Math.round(at * FPS)).padStart(4, "0");
          const png = readFileSync(`${file}-${frame}.png`).toString("base64");
          return `<img src="data:image/png;base64,${png}" width="${CELL.width * 3}">`;
        });
        rows.push(`<div class="row"><b>${label}</b>${shots.join("")}</div>`);
      }
      films.push(`<h2>${skin}</h2>${rows.join("")}`);
    }
  });
  await saveSheet(
    out,
    `<h1>${CHARACTERS[id].name}: skins in motion</h1><div class="row"><b></b>${SHOWN.map(([label]) => `<em>${label}</em>`).join("")}</div>${films.join("")}`,
    `.row{align-items:center;gap:6px;margin:0 0 6px}.row b{width:70px}em{width:${CELL.width * 3}px;font-style:normal}`,
  );
} finally {
  rmSync(dir, { recursive: true });
}
