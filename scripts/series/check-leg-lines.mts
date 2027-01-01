/**
 * Is the line at every knee and heel one soft line (the owner, 1 Jan)? Each
 * leg over its own body, in every frame of the film or from one second of it
 * to another:
 *   npx tsx scripts/series/check-leg-lines.mts [from to]
 * Fails where one has a cut end or a corner, or is there all at once
 * (leg-lines.ts).
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { changeFrom, faultsOf, type LegLineAt } from "./leg-lines";
import { lookOver } from "./look-over";
import { spellsOf, spellTold } from "./spells";
import { stretchesOf } from "./stretches";
import { secondsOf } from "./trembles";

const { script, parts } = EPISODE_1;
const [from = 0, to = script.seconds] = process.argv.slice(2).map(Number);
const tracks = new Map<string, LegLineAt[]>();
await lookOver(
  stretchesOf(parts, Math.round(from * FPS), Math.round(to * FPS)),
  async (film, s) => {
    const frames = Array.from({ length: s.to - s.from }, (_, i) => s.from + i);
    const seen = await film.legLines(frames.map(secondsOf));
    for (const [i, lines] of seen.entries())
      for (const { who, leg, ...line } of lines) {
        const name = `${who}'s ${leg}`;
        if (!tracks.has(name)) tracks.set(name, []);
        tracks.get(name)!.push({ ...line, name, frame: frames[i] });
      }
  },
);
const cuts = new Set(
  [...(script.cuts ?? []), ...parts.map((part) => part.start)].map((at) =>
    Math.round(at * FPS),
  ),
);
let lines = 0;
const spells = spellsOf(
  [...tracks.values()].flatMap((track) => {
    lines += track.length;
    return track
      .sort((a, b) => a.frame - b.frame)
      .flatMap((it, i) => {
        const before = track[i - 1],
          follows = before?.frame === it.frame - 1 && !cuts.has(it.frame);
        return [...faultsOf(it), ...(follows ? changeFrom(before, it) : [])];
      });
  }),
);
for (const it of spells) console.log(spellTold(it));
const seconds = [
  ...new Set(
    [...tracks.values()].flat().map(({ frame }) => Math.floor(frame / FPS)),
  ),
].sort((a, b) => a - b);
console.log(`seconds with such a leg: ${seconds.join(" ")}`);
console.log(`${lines} lines looked at, ${spells.length} stretches wrong`);
if (spells.length) process.exitCode = 1;
