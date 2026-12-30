/**
 * Does any line of a figure tremble in episode 2 (../../../trembles.ts)? In
 * every frame of each shot, on the shot's own clock:
 *   npx tsx scripts/series/episodes/ep2/film/check-trembles.mts [shot…]
 * What is quick on purpose (quick-moves.ts) is told apart.
 */
import { FPS } from "../../../engine/scene";
import { FONT_URLS } from "../../../open-film";
import { againIfHung, inTime, tidied } from "../../../hung-pages";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { spellsOf, spellTold, type Spell } from "../../../spells";
import { secondsOf, tremblesIn, type SpotAt } from "../../../trembles";
import { labelOf, numberFrom } from "../plan/shots";
import { timedShots, type TimedShot } from "../plan/timed";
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
async function tracksOf({ number, at, lasts }: TimedShot) {
  const first = Math.ceil(at * FPS - 1e-6),
    count = Math.ceil((at + lasts) * FPS - 1e-6) - first,
    tracks = new Map<string, SpotAt[]>();
  // (Where one page hung a new one goes on, from a little before. It breathes
  //  on its own clock: what it sees is followed by itself.)
  let from = 0,
    pages = 0;
  const follow = () =>
    withFilmPage(async (page) => {
      const pageTold = pages++ ? `, page ${pages}` : "";
      from = Math.max(0, from - AT_ONCE);
      for (; from < count; from += AT_ONCE) {
        const times = Array.from(
          { length: Math.min(AT_ONCE, count - from) },
          (_, i) => Math.max(0, secondsOf(first + from + i) - at),
        );
        const seen = await inTime(
          tidied(
            page,
            page.evaluate(
              async ({ module, fonts, number, times }) => {
                const { linesAt } = (await import(
                  /* @vite-ignore */ module
                )) as typeof import("./lines-of-shot");
                return linesAt(fonts, number, times);
              },
              {
                module: moduleUrl(
                  "scripts/series/episodes/ep2/film/lines-of-shot.ts",
                ),
                ...{ fonts: FONT_URLS, number, times },
              },
            ),
          ),
          `frame ${from}`,
        );
        for (const [i, spots] of seen.entries())
          for (const { who, facing, spot, x, y } of spots) {
            const name = `${who} ${facing}'s ${spot}${pageTold}`;
            if (!tracks.has(name)) tracks.set(name, []);
            tracks.get(name)!.push({ frame: from + i, x, y });
          }
      }
    });
  await againIfHung(`shot ${labelOf(number)}`, follow);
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
