// A boss's faces close up, a row for each state, a column for each way it is
// turned, as the battle's rig draws them:
//   npx tsx scripts/boss-redesign/faces.ts <out.png> <boss[:twin]> <today|new> [states=all] [turns=0,45,90,270,315] [zoom=4]
// `today`: the page that shipped on BEFORE (origin/claude/game-2-0). `new`: the
// same page, its faces painted from the drawings as they are now.
// WIDE=2 shows twice as much round the face (a cell twice as large).
// SHIPPED=1 with `new` takes the page in this checkout as it is.
// Needs the visual harness on VISUAL_PORT (4291).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import type { PagePicture } from "../../apps/client/src/boss-redesign/kit/page";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import { openBlank, withPage } from "./browser";
import { FACED } from "./face-states";
import type { Faces } from "./page/faces";
import { PAINTED, SHIPPED } from "./picture-inputs";

const [
  ,
  ,
  out,
  who,
  which,
  states = "all",
  turns = "0,45,90,270,315",
  zoom = "4",
] = process.argv;
const { WIDE = "1" } = process.env;
const BEFORE = process.env.BEFORE ?? "origin/claude/game-2-0";
const face = FACED[who];
if (!face) throw Error(`no face "${who}": one of ${Object.keys(FACED)}`);
const [boss, twin] = who.split(":");

function shippedPage(): PagePicture {
  const { page } = SHIPPED.find((s) => s.boss === boss)!,
    read = (file: string) =>
      which === "today" || process.env.SHIPPED !== "1"
        ? execFileSync(
            "git",
            ["show", `${BEFORE}:apps/client/src/boss-redesign/painted/${file}`],
            { maxBuffer: 1 << 28 },
          )
        : readFileSync(PAINTED + file);
  return {
    url: `data:image/webp;base64,${read(`${page}.webp`).toString("base64")}`,
    ...JSON.parse(read(`${page}.json`).toString()),
  };
}
const facing = turns.split(",").map(Number),
  rows =
    states === "all"
      ? Object.values(face.states)
      : states.split(",").map((name) => {
          const state = face.states[name];
          if (!state)
            throw Error(`${who} has no "${name}": ${Object.keys(face.states)}`);
          return state;
        }),
  order: Faces = {
    boss: boss as RaidBossId,
    twin: twin === undefined ? undefined : (Number(twin) as 0 | 1),
    cells: rows.flatMap((state) => facing.map((turn) => ({ turn, ...state }))),
    columns: facing.length,
    width: Math.round(face.span.x * Number(WIDE) * Number(zoom)),
    height: Math.round(face.span.y * Number(WIDE) * Number(zoom)),
    zoom: Number(zoom),
    middle: face.middle,
    background: process.env.BACKGROUND ?? "#a9bacb",
    page: shippedPage(),
    fresh: which === "new" && process.env.SHIPPED !== "1",
  };
await withPage({ width: 200, height: 200 }, async (page) => {
  await openBlank(page);
  const png = await page.evaluate(
    async ({ root, order }) => {
      const { drawFaces } = await import(
        `/@fs${root}/scripts/boss-redesign/page/faces.ts`
      );
      return (await drawFaces(order)) as string;
    },
    { root: process.cwd(), order },
  );
  writeFileSync(out, Buffer.from(png.split(",")[1], "base64"));
});
