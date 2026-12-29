/** How loud a sound is in the film, on a phone, beside a line simply spoken. */
import type { Sound } from "../engine/scene";
import { BEDS, isBed, type Bed } from "./beds";
import { fromDb, RATE, toDb } from "./dsp";
import { makeSound } from "./foley";
import { onPhone, together, windows } from "./heard";
import { LEVEL, type Stereo } from "./mix";
import { isNature, natureSound } from "./nature";
import { SPOKEN_RMS } from "./voices";

/** A spoken line there, in dB. */
export const SPOKEN_DB = toDb(SPOKEN_RMS * LEVEL.voice);
/** Each ear gets this much of a sound in the middle. */
const EACH_EAR_DB = -toDb(Math.SQRT2);
/** So much of what goes on is enough to tell how loud it is, in seconds. */
const TASTE_S = 6;
const heardOf = ([left, right]: Stereo) =>
  windows([onPhone(left), onPhone(right)], 0, left.length / RATE);

function bedDb(kind: Bed) {
  const sound = isNature(kind)
    ? natureSound(kind, 0, TASTE_S)
    : [0, 1].map(() => makeSound({ kind, at: 0, for: TASTE_S }));
  return (
    together(heardOf(sound as unknown as Stereo)) +
    BEDS[kind].loud +
    toDb(LEVEL.beds)
  );
}
function soundDb(it: Sound) {
  const made = makeSound(it);
  return (
    Math.max(...heardOf([made, made]).map(({ db }) => db)) +
    EACH_EAR_DB +
    toDb(LEVEL.sounds)
  );
}
/** The `loud` that puts it so many dB beside a voice: what goes on as a whole,
 *  anything else at its loudest tenth of a second. */
export const loudBeside = (it: Sound, db: number) =>
  fromDb(SPOKEN_DB + db - (isBed(it.kind) ? bedDb(it.kind) : soundDb(it)));
