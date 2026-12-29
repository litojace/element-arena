/**
 * Does any line of a figure tremble (the owner, 29 Dec)? The outline of every
 * head and body and the joints of every bent arm, in every frame of the film or
 * from one second of it to another:
 *   npx tsx scripts/series/check-trembles.mts [from to]
 * Fails where a spot goes to and fro about its own smooth way, or jumps
 * (trembles.ts).
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { lookOver } from "./look-over";
import { spellsOf, spellTold } from "./spells";
import { stretchesOf } from "./stretches";
import { secondsOf, tremblesIn, type SpotAt } from "./trembles";

const { script, parts } = EPISODE_1;
const [from = 0, to = script.seconds] = process.argv.slice(2).map(Number);
const tracks = new Map<string, SpotAt[]>();
await lookOver(
  stretchesOf(parts, Math.round(from * FPS), Math.round(to * FPS)),
  async (film, s) => {
    const frames = Array.from({ length: s.to - s.from }, (_, i) => s.from + i);
    const seen = await film.lines(frames.map(secondsOf));
    for (const [i, spots] of seen.entries())
      for (const { who, facing, spot, x, y } of spots) {
        const name = `${who} ${facing}'s ${spot}`;
        if (!tracks.has(name)) tracks.set(name, []);
        tracks.get(name)!.push({ frame: frames[i], x, y });
      }
  },
);
const cuts = new Set(
  [...(script.cuts ?? []), ...parts.map((part) => part.start)].map((at) =>
    Math.round(at * FPS),
  ),
);
const spells = spellsOf(
  [...tracks].flatMap(([name, track]) => tremblesIn(name, track, cuts)),
);
for (const it of spells) console.log(spellTold(it));
console.log(
  `${tracks.size} spots followed, ${spells.length} stretches where one trembles or jumps`,
);
if (spells.length) process.exitCode = 1;
