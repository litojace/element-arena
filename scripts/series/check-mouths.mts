/**
 * Does whoever has a line open its mouth for it (played-by.ts)?
 *   npx tsx scripts/series/check-mouths.mts
 * Every line and cry of the film, said by an actor who keeps its own mouth:
 * in each frame that has a sound, it has that sound's mouth.
 */
import { speaking } from "./engine/acting";
import { playedBy } from "./engine/played-by";
import { FPS } from "./engine/scene";
import { takeOf } from "./engine/speech";
import { EPISODE_1 } from "./episodes/ep1/episode";

const { script } = EPISODE_1;
const speaks = speaking(script);
const still = () =>
  ({ facing: "right", mouth: "own", act: () => undefined }) as const;
const pose = playedBy(script, {
  voltkit: still,
  pyranda: still,
  mossloth: still,
});
let broken = 0;
const lines = [...script.lines, ...script.screams];
for (const line of lines) {
  const frames = Math.floor(takeOf(line).seconds * FPS);
  let sounds = 0,
    wrong = 0;
  for (let i = 0; i < frames; i++) {
    const t = line.at + i / FPS,
      said = speaks(t, line.who);
    if (!said) continue;
    sounds++;
    if (pose(t, line.who).mouth !== said) wrong++;
  }
  if (sounds > 0 && wrong === 0) continue;
  broken++;
  console.log(
    `BROKEN "${line.id}" (${line.who}, ${line.at.toFixed(2)} s): the mouth is wrong in ${wrong} of ${sounds} frames`,
  );
}
console.log(`${lines.length} lines, ${broken} without their mouth`);
if (broken) process.exitCode = 1;
