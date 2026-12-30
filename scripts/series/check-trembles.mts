/**
 * Does any line of a figure tremble (the owner, 29 Dec)? The outline of every
 * head and body and the joints of every bent arm, in every frame of the film or
 * from one second of it to another:
 *   npx tsx scripts/series/check-trembles.mts [from to]
 * Fails where a spot goes to and fro about its own smooth way, or jumps
 * (trembles.ts). What is quick on purpose (episodes/ep1/quick-moves.ts) is
 * told apart.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { QUICK_MOVES } from "./episodes/ep1/quick-moves";
import { lookOver } from "./look-over";
import { spellsOf, spellTold, type Spell } from "./spells";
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
/** The quick move that spell is all in, if it is one. */
const moveOf = ({ name, from, to }: Spell) =>
  QUICK_MOVES.find(
    (it) =>
      name.startsWith(`${it.who} `) &&
      from >= it.from * FPS &&
      to <= it.to * FPS,
  );
const wrong = spells.filter((it) => !moveOf(it));
for (const it of wrong) console.log(spellTold(it));
for (const move of QUICK_MOVES) {
  const its = spells.filter((it) => moveOf(it) === move);
  if (its.length)
    console.log(
      `meant ${move.from} to ${move.to} s: ${move.who} ${move.why} (${its.length} stretches)`,
    );
}
console.log(
  `${tracks.size} spots followed, ${wrong.length} stretches where one trembles or jumps`,
);
if (wrong.length) process.exitCode = 1;
