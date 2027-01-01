/**
 * Is the line at every knee and heel one soft line (leg-lines.ts), in the
 * shots that ask for such legs (soft-legs.ts)? About a second a picture:
 *   npx tsx scripts/series/episodes/ep2/film/check-leg-lines.mts [from to]
 */
import { spellsOfLegs, type LegLineAt } from "../../../leg-lines";
import { withServer } from "../../../page";
import { spellTold } from "../../../spells";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { followFrames } from "./follow-frames";
import type { DrawnLegLine } from "./legs-of-shot";
import { hasSoftLegs } from "./soft-legs";

/** So many pictures in one question. */
const AT_ONCE = 15;
const [from, to] = askedNumbers(process.argv.slice(2));
let looked = 0,
  wrong = 0;
await withServer(async () => {
  for (const shot of timedShots()) {
    const { number } = shot;
    if (number < from || number > to || !hasSoftLegs(number)) continue;
    const frames: DrawnLegLine[][] = [];
    await followFrames<DrawnLegLine[]>(shot, {
      ...{ module: "legs-of-shot.ts", asks: "legLinesAt", atOnce: AT_ONCE },
      each: (frame, lines) => (frames[frame] = lines),
    });
    const lines: LegLineAt[] = frames.flatMap((all, frame) =>
        all.map(({ who, leg, ...line }) => ({
          ...{ ...line, frame, name: `${who}'s ${leg}` },
        })),
      ),
      spells = spellsOfLegs(lines);
    looked += lines.length;
    wrong += spells.length;
    for (const it of spells)
      console.log(`shot ${labelOf(number)}: ${spellTold(it)}`);
  }
});
console.log(`${looked} lines looked at, ${wrong} stretches wrong`);
if (wrong) process.exitCode = 1;
