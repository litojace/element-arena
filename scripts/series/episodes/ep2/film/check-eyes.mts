/**
 * Do anybody's eyes in episode 2 turn into another drawing for a picture or two
 * and back (continuity/eye-flashes.ts): a blink that opens shut eyes, a look
 * that is there and gone?
 *   npx tsx scripts/series/episodes/ep2/film/check-eyes.mts [from-to | from to]
 * It poses the figures and paints no picture. What each shot changed, with
 * `--all`: to see that a take before and after a change has the same eyes.
 */
import {
  eyeFlashes,
  eyeFlashTold,
  type EyesDrawn,
} from "../../../continuity/eye-flashes";
import { withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { followFrames } from "./follow-frames";

const args = process.argv.slice(2),
  all = args.includes("--all"),
  [from, to] = askedNumbers(args.filter((it) => it !== "--all"));
/** So many pictures in one question. */
const AT_ONCE = 15;
let looked = 0,
  flashes = 0;
await withServer(async () => {
  for (const shot of timedShots()) {
    if (shot.number < from || shot.number > to) continue;
    const frames: EyesDrawn[] = [],
      label = labelOf(shot.number);
    await followFrames<EyesDrawn>(shot, {
      ...{ module: "eyes-of-shot.ts", asks: "eyesAt", atOnce: AT_ONCE },
      each(frame, eyes) {
        frames[frame] = eyes;
        if (all)
          for (const [who, drawing] of Object.entries(eyes))
            console.log(`       ${label} ${frame} ${who} ${drawing ?? "-"}`);
      },
    });
    if (!frames.some((it) => Object.keys(it).length))
      console.log(`       ${label}: nobody asked, it isn't in the kitchen`);
    looked += frames.length;
    for (const flash of eyeFlashes(frames)) {
      flashes += 1;
      console.log(`FLASH  ${label}, ${eyeFlashTold(flash)}`);
    }
  }
});
console.log(`${looked} pictures, ${flashes} times eyes flash another drawing`);
if (flashes) process.exitCode = 1;
