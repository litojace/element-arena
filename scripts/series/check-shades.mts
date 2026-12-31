/**
 * The soft shades on the ground, in every frame of the film or from one second
 * of it to another:
 *   npx tsx scripts/series/check-shades.mts [from to]
 * Fails where one is there in one frame and gone, or far paler, in the next. It
 * tells what was let stand (episodes/ep1/shades-accepted.ts) apart.
 */
import { shadesAlone } from "./engine/laid-shades";
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { SHADES_ACCEPTED } from "./episodes/ep1/shades-accepted";
import { lookOver } from "./look-over";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const cuts = new Set(
  [
    ...(EPISODE_1.script.cuts ?? []),
    ...EPISODE_1.parts.map((part) => part.start),
  ].map((cut) => Math.round(cut * FPS)),
);
const seen: Seen[] = [];
let looked = 0;
await lookOver(
  stretchesOf(EPISODE_1.parts, Math.round(from * FPS), Math.round(to * FPS)),
  async (film, s) => {
    // (One frame more, to know the last of the stretch before.)
    const first = cuts.has(s.from) ? s.from : s.from - 1,
      frames = Array.from({ length: s.to - first }, (_, i) => first + i),
      all = await film.shades(
        frames.map((frame) => Number((frame / FPS).toFixed(5))),
      );
    for (const [i, now] of all.entries()) {
      looked += now.length;
      const frame = frames[i];
      if (!i || cuts.has(frame)) continue;
      const tell = (word: string, these = now, those = all[i - 1]) => {
        for (const { shade, by } of shadesAlone(these, those))
          seen.push({
            ...{ frame, much: by, name: `a shade ${word} at once` },
            what: `by ${by.toFixed(2)} at ${Math.round(shade.x)}, ${Math.round(shade.y)}`,
          });
      };
      tell("comes");
      tell("goes", all[i - 1], now);
    }
  },
);
let wrong = 0;
for (const it of spellsOf(seen)) {
  const why = SHADES_ACCEPTED.find(
    ({ at }) => it.from === it.to && Math.round(at * FPS) === it.from,
  )?.why;
  if (!why) wrong++;
  console.log(why ? `${spellTold(it, "meant")}: ${why}` : spellTold(it));
}
console.log(`${looked} shades looked at, ${wrong} stretches wrong`);
if (!looked) throw new Error("No shade was laid: the check saw nothing");
if (wrong) process.exitCode = 1;
