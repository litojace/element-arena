/**
 * Does what lies on a head touch it, in every frame of the film or from one
 * second of it to another (props/rests-on.ts)?
 *   npx tsx scripts/series/check-rests.mts [from to]
 * (But where a trip throws it off: THROWN.) Fails where there is air between them; says how far it reaches into the fur
 * at least and at most, in rig units (a champion is 85 high).
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { lookOver } from "./look-over";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

/** Where it is thrown off that head: the trip, in the film's seconds. */
const THROWN = [105.2, 105.6] as const;
const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const seen: Seen[] = [],
  all: { frame: number; into: number }[] = [];
await lookOver(
  stretchesOf(EPISODE_1.parts, Math.round(from * FPS), Math.round(to * FPS)),
  async (film, s) => {
    const frames = Array.from({ length: s.to - s.from }, (_, i) => s.from + i),
      times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
    for (const [i, rests] of (await film.rests(times)).entries())
      for (const { who, into } of rests) {
        const t = frames[i] / FPS;
        if (t > THROWN[0] && t < THROWN[1]) continue;
        all.push({ frame: frames[i], into });
        if (into < 0)
          seen.push({
            ...{ frame: frames[i], much: -into },
            name: `air under what lies on ${who}'s head`,
            what: `${(-into).toFixed(2)} rig units`,
          });
      }
  },
);
const spells = spellsOf(seen);
for (const it of spells) console.log(spellTold(it));
if (!all.length)
  throw new Error("Nothing lay on a head there: the check saw nothing");
const by = all.toSorted((a, b) => a.into - b.into);
for (const [name, { frame, into }] of [
  ["least", by[0]],
  ["most", by.at(-1)!],
] as const)
  console.log(
    `${name}: ${into.toFixed(2)} into the fur at ${(frame / FPS).toFixed(2)} s`,
  );
console.log(`${all.length} looks, ${spells.length} stretches with air`);
if (spells.length) process.exitCode = 1;
