/**
 * Does any line of a figure tremble in episode 2 (../../../trembles.ts)? In
 * every frame of each shot, on the shot's own clock:
 *   npx tsx scripts/series/episodes/ep2/film/check-trembles.mts [shot…]
 * What is quick on purpose (quick-moves.ts) is told apart.
 */
import { FPS } from "../../../engine/scene";
import type { LineSpot } from "../../../engine/measure-tremble";
import { withServer } from "../../../page";
import { spellsOf, spellTold, type Spell } from "../../../spells";
import { tremblesIn, type SpotAt } from "../../../trembles";
import { labelOf, numberFrom } from "../plan/shots";
import { timedShots, type TimedShot } from "../plan/timed";
import { followFrames } from "./follow-frames";
import { QUICK_MOVES } from "./quick-moves";

const PAGES = 2,
  /** One picture's lines take about a second. */
  AT_ONCE = 4;
const asked = process.argv.slice(2).map(numberFrom),
  waiting = timedShots().filter(
    ({ number }) => !asked.length || asked.includes(number),
  );
let wrong = 0,
  followed = 0;

/** Each spot's way through the shot, on the frames the film has. */
async function tracksOf(shot: TimedShot) {
  const tracks = new Map<string, SpotAt[]>();
  await followFrames<LineSpot[]>(shot, {
    module: "lines-of-shot.ts",
    asks: "linesAt",
    atOnce: AT_ONCE,
    // (It breathes on its own clock: what a new page sees is followed by
    //  itself.)
    each(frame, spots, page) {
      for (const { who, facing, spot, x, y } of spots) {
        const name = `${who} ${facing}'s ${spot}${page ? `, page ${page + 1}` : ""}`;
        if (!tracks.has(name)) tracks.set(name, []);
        tracks.get(name)!.push({ frame, x, y });
      }
    },
  });
  return tracks;
}
const meant = (shot: number, { name, from, to }: Spell) =>
  QUICK_MOVES.find(
    (it) =>
      it.shot === shot &&
      name.startsWith(`${it.who} `) &&
      from >= it.from * FPS - 1 &&
      to <= it.to * FPS + 1,
  );
async function look() {
  for (let shot = waiting.shift(); shot; shot = waiting.shift()) {
    const { number } = shot,
      tracks = await tracksOf(shot),
      spells = spellsOf(
        [...tracks].flatMap(([name, track]) =>
          tremblesIn(name, track, new Set()),
        ),
      ),
      bad = spells.filter((it) => !meant(number, it));
    followed += tracks.size;
    wrong += bad.length;
    console.log(
      `shot ${labelOf(number)}: ${tracks.size} spots, ${bad.length} wrong, ${spells.length - bad.length} meant`,
    );
    for (const it of bad) console.log(`  ${spellTold(it)}`);
  }
}
await withServer(() => Promise.all(Array.from({ length: PAGES }, look)));
console.log(
  `${followed} spots followed, ${wrong} stretches where one trembles or jumps`,
);
if (wrong) process.exitCode = 1;
