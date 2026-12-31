/**
 * Does any ear or horn seen from the side come off its head
 * (engine/ear-roots.ts), in any frame of the film or from one second of it to
 * another? And where are Pyranda's folded, how far: those are to be looked at.
 *   npx tsx scripts/series/check-ears.mts [from to]
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { lookOver } from "./look-over";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

/** Folded by less than this nobody sees it, in radians. */
const SEEN_FOLDED = 0.08;
const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const off: Seen[] = [],
  folded: Seen[] = [];
let looks = 0;
await lookOver(
  stretchesOf(EPISODE_1.parts, Math.round(from * FPS), Math.round(to * FPS)),
  async (film, s) => {
    const frames = Array.from({ length: s.to - s.from }, (_, i) => s.from + i),
      times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
    for (const [i, ears] of (await film.ears(times)).entries())
      for (const it of ears) {
        looks++;
        const frame = frames[i];
        for (const what of it.off)
          off.push({ frame, much: 1, name: `OFF ${what.split(",")[0]}`, what });
        if (Math.abs(it.fold) > SEEN_FOLDED)
          folded.push({
            ...{ frame, much: Math.abs(it.fold) },
            name: `${it.who}'s ears fold ${it.fold > 0 ? "back" : "ahead"}`,
            what: `${it.fold.toFixed(2)} radians`,
          });
      }
  },
);
if (!looks) throw new Error("Nobody was there: the check saw no ears");
for (const it of spellsOf(folded)) console.log(spellTold(it, "meant"));
const spells = spellsOf(off);
for (const it of spells) console.log(spellTold(it));
console.log(
  `${looks} looks, ${spells.length} stretches with an ear off a head`,
);
if (spells.length) process.exitCode = 1;
