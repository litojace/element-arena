// How far each champion's hands and tail sit from today's while it casts, so
// the skill art can leave from the right place (tests/visual/harness/
// cast-points.ts measures them on the real rig). Writes a table and the
// numbers behind it.
//   npx tsx scripts/champion-redesign/cast-points.ts <outDir> [champion,…]
import { mkdirSync, writeFileSync } from "node:fs";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Page } from "playwright";
import type {
  CastOrder,
  LimbEnds,
  NamedEnds,
  Point,
  View,
} from "../../tests/visual/harness/cast-points";
import { withHarness, withRigPage } from "./harness";
import { saveSheet } from "./sheet";

const [, , out, only] = process.argv;
const ids = (only?.split(",") ?? Object.keys(CHARACTERS)) as CharacterId[];
const VIEWS: readonly View[] = ["down", "left", "right", "up"];
/** What a battle draws a fighter's rig at (arena-scene.ts). */
const COURT_SCALE = 0.7;
/** A strike is at its fullest this far into a move (rig.ts). */
const STRIKE = 0.4;
/** Each move with the time it lasts (controls.ts, castDuration). */
const MOVES: readonly CastOrder[] = (
  [
    ["basic", 220],
    ["skill0", 360],
    ["skill1", 360],
    ["skill2", 360],
    ["skill3", 650],
  ] as const
).map(([move, ms]) => ({ move, ms, at: ms * STRIKE }));

/** Today's Tidefin: its blade's tip is nearer the shoulder than its paw is. */
const TODAY_NAMED: Partial<Record<CharacterId, NamedEnds>> = {
  tidefin: { down: { armR: [151, 92] } },
};

type Measured = Record<View, LimbEnds[]>;
/** The frames drawn for a look at the points, and their size. */
const SHOWN: readonly { view: View; move: number }[] = [
  { view: "down", move: 0 },
  { view: "down", move: 1 },
  { view: "left", move: 0 },
  { view: "left", move: 1 },
  { view: "up", move: 0 },
];
const CELL = 190;
const DRAWN = 2.4;
/** The same frames, with each measured end marked on them. */
async function marked(page: Page, id: CharacterId, ends: Measured) {
  const cells: string[] = [];
  for (const { view, move } of SHOWN) {
    const { ms, at, move: state } = MOVES[move];
    const image = await page.evaluate(
      async ([strip, at, cell, scale]) => {
        const { championMoves } = await import("/champion-moves.ts" as string);
        const film = championMoves([strip], [at / 1000], {
          cell,
          scale,
          stamps: false,
          background: "#a8b8ca",
        });
        await film.loaded;
        film.draw();
        const url = film.game.canvas.toDataURL() as string;
        film.game.destroy(true);
        return url;
      },
      [{ id, move: state, dir: view, ms }, at, CELL, DRAWN] as const,
    );
    const dots = Object.entries(ends[view][move]).map(
      ([limb, [x, y]]) =>
        `<i class="${limb}" style="left:${CELL / 2 + (x * DRAWN) / COURT_SCALE}px;top:${CELL * 1.25 * 0.72 + (y * DRAWN) / COURT_SCALE}px"></i>`,
    );
    cells.push(`<figure><img src="${image}">${dots.join("")}</figure>`);
  }
  return cells.join("");
}
const measure = (cast: "polished" | null, id: CharacterId) =>
  withRigPage(cast, async (page) => {
    const ends = await page.evaluate(
      async ([id, views, moves, scale, named]) => {
        const { castPoints } = await import("/cast-points.ts" as string);
        return castPoints(id, views, moves, scale, named) as Promise<Measured>;
      },
      [
        id,
        VIEWS,
        MOVES,
        COURT_SCALE,
        cast ? {} : (TODAY_NAMED[id] ?? {}),
      ] as const,
    );
    return { ends, picture: await marked(page, id, ends) };
  });

/** Today's Tidefin has its blade on its arm: that end is the blade's. */
const withBlade = (today: Measured, next: Measured) =>
  Object.fromEntries(
    VIEWS.map((view) => [
      view,
      today[view].map(({ armR, ...ends }, i) =>
        next[view][i]?.blade ? { ...ends, blade: armR } : { armR, ...ends },
      ),
    ]),
  ) as Measured;
const apart = (a?: Point, b?: Point) =>
  a && b ? Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])) : null;
const at = (p?: Point) =>
  p ? `${Math.round(p[0])}, ${Math.round(p[1])}` : "hidden";
const NAMES = {
  armR: "right arm",
  armL: "left arm",
  tail: "tail",
  blade: "blade's tip",
} as const;
const VIEW_NAMES = {
  down: "front",
  left: "facing left",
  right: "facing right",
  up: "back",
} as const;

const rows: string[] = [];
const pictures: string[] = [];
const numbers: Record<string, { today: Measured; new: Measured }> = {};
mkdirSync(out, { recursive: true });
await withHarness(async () => {
  for (const id of ids) {
    const before = await measure(null, id),
      after = await measure("polished", id);
    const next = after.ends,
      today = withBlade(before.ends, next);
    pictures.push(
      `<section><h2>${CHARACTERS[id].name}</h2><div class="row">${before.picture}</div><div class="row">${after.picture}</div></section>`,
    );
    numbers[id] = { today, new: next };
    for (const view of VIEWS)
      for (const limb of ["armR", "armL", "tail", "blade"] as const) {
        const pairs = MOVES.map(
          (_, i) => [today[view][i][limb], next[view][i][limb]] as const,
        );
        if (pairs.every(([a, b]) => !a && !b)) continue;
        rows.push(
          `| ${CHARACTERS[id].name} | ${VIEW_NAMES[view]} | ${NAMES[limb]} | ${at(pairs[0][0])} | ${at(pairs[0][1])} | ${pairs.map(([a, b]) => apart(a, b) ?? "–").join(" / ")} |`,
        );
      }
    console.log(id);
  }
});
writeFileSync(`${out}/cast-points.json`, JSON.stringify(numbers, null, 1));
writeFileSync(
  `${out}/cast-points-table.md`,
  `| Champion | View | Limb end | Today, basic | 2.0, basic | Moved: basic / skill 1 / 2 / 3 / ultimate |\n| --- | --- | --- | --- | --- | --- |\n${rows.join("\n")}\n`,
);
await saveSheet(
  `${out}/cast-points.png`,
  `<h1>Where the hands and the tail end as a move strikes</h1><p>Each champion: today above, 2.0 below. Front: basic, skill 1. Facing left: basic, skill 1. Back: basic. Red: right arm. Blue: left arm. Green: tail. Gold: a drawn blade's tip, where it is inside the picture.</p><div class="grid">${pictures.join("")}</div>`,
  `.grid{display:grid;grid-template-columns:repeat(2,max-content);gap:12px 36px}.row{display:flex;gap:4px;margin:0 0 4px}figure{position:relative;overflow:hidden;width:${CELL}px;height:${CELL * 1.25}px}img{display:block;width:100%}i{position:absolute;width:10px;height:10px;margin:-7px;border:2px solid #fff;border-radius:50%;box-sizing:content-box}.armR{background:#e02020}.armL{background:#2050e0}.tail{background:#109030}.blade{background:#e8b020}`,
);
