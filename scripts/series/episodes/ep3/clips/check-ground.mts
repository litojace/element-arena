/**
 * Whoever and whatever stands on the roof touches it, in every shot: its
 * lowest edge is on the floor, neither over it nor sunk in it. Its dark line,
 * its shadow and its mirror start from that very edge (roof/on-ground.ts).
 *   npx tsx scripts/series/episodes/ep3/clips/check-ground.mts [--every n] [shot…]
 * All shots if none is named. What a clip lifts (a hop, a fall) may be turned
 * any way up there, and only not sink. In hundredths of a champion's height.
 */
import { parseArgs } from "node:util";
import { FONT_URLS } from "../../../open-film";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { CUT_SHOTS, filmedAs } from "../plan/cut";
import type { Stands } from "./ground-page";
import { orItDies } from "./or-it-dies";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { every: { type: "string", default: "15" } },
});
type InPage = typeof import("./ground-page");
/** Soles are drawn 2.6 under the line a figure stands on (engine/legs.ts,
 *  GROUND): seen from above, that is the floor just before it. */
const [HIGHEST, LOWEST] = [0.5, -6];
const PAGES = 1;
const module = moduleUrl("scripts/series/episodes/ep3/clips/ground-page.ts"),
  every = Number(values.every),
  shots = positionals.length ? positionals : CUT_SHOTS.map(({ name }) => name);

const groundIn = (shot: string) =>
  withFilmPage((page) =>
    orItDies(
      page,
      `shot ${shot}`,
      page.evaluate(
        async ({ module, ...ask }) =>
          ((await import(/* @vite-ignore */ module)) as InPage).groundIn(
            ask.fonts,
            ask.shot,
            ask.every,
          ),
        { module, fonts: FONT_URLS, shot: String(filmedAs(shot)), every },
      ),
    ),
  );
const over = (it: Stands) => (it.sole - it.floor - it.lifted) * 100;
/** Up there by less than this it still has a foot on the floor. */
const HARDLY = 0.02;
const isOff = (it: Stands) =>
  it.lifted > HARDLY
    ? (it.sole - it.floor) * 100 < LOWEST
    : over(it) > HIGHEST || over(it) < LOWEST;
let [looks, wrong] = [0, 0];
function tell(shot: string, who: string, its: readonly Stands[]) {
  const all = its.map(over),
    off = its.filter(isOff),
    high = Math.max(...its.map((it) => it.lifted)) * 100;
  looks += its.length;
  wrong += off.length;
  console.log(
    `${off.length ? "WRONG " : ""}shot ${shot}: ${who} ${Math.min(...all).toFixed(1)} to ${Math.max(...all).toFixed(1)}${high ? `, lifted up to ${high.toFixed(0)}` : ""}${off.length ? `, off in ${off.map((it) => it.frame).join(" ")}` : ""}`,
  );
}
await withServer(() =>
  Promise.all(
    Array.from({ length: PAGES }, async (_, page) => {
      for (const shot of shots.filter((_, i) => i % PAGES === page)) {
        const found = await groundIn(shot);
        for (const who of new Set(found.map((it) => it.who)))
          tell(
            shot,
            who,
            found.filter((it) => it.who === who),
          );
      }
    }),
  ),
);
console.log(`${looks} looks, off the floor in ${wrong}`);
if (!looks) throw new Error("Nothing stood on the floor: nothing was seen");
if (wrong) process.exitCode = 1;
