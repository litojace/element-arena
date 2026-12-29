/**
 * Does whoever has a line say its words (engine/lip-sync.ts)?
 *   npx tsx scripts/series/check-mouths.mts
 * Every line and cry of the film, said by actors who keep their own mouths:
 * - lips are closed in the middle of every M, B and P longer than two frames,
 *   and the mouth is open in the middle of every big vowel;
 * - lips start to close, a big vowel to open, and a mouth to speak, within two
 *   frames of when it is heard;
 * - every W before a vowel has its pucker, where there is time for two shapes,
 *   and the mouth is shut in the middle
 *   of every pause;
 * - an open mouth held for long moves with the voice;
 * - no shape is held for less than two frames;
 * - the mouth rests when nobody speaks.
 */
import type { CharacterId } from "@arena/shared";
import type { Mouth } from "./engine/talking-heads";
import { isStressed, isVowel, shapesOf } from "./engine/lip-shapes";
import {
  PAUSE,
  SHORT_PAUSE,
  type SpokenMouth,
  type SpokenSound,
} from "./engine/lip-sync";
import { playedBy } from "./engine/played-by";
import { FPS } from "./engine/scene";
import { takeOf } from "./engine/speech";
import { EPISODE_1 } from "./episodes/ep1/episode";

const { script } = EPISODE_1;
/** How far a mouth may start from its sound, in frames. */
const OFF = 2;
/** Shorter than this, a sound may pass unseen, in frames. */
const SEEN = 2;
/** A small sound shorter than this may have no mouth of its own, in frames. */
const BRIEF = 3;
/** No shape is held for less, in frames (said here again on purpose: this
 *  checks the planner, so it does not ask it). */
const HELD = 2;
/** The mouth shuts in a pause longer than this, in seconds (its own number,
 *  as HELD is). */
const PAUSE = 0.11;
/** An open mouth held so long moves, in frames. */
const STILL = 6;
/** An open mouth's jaw is at least so far down, in art units. */
const OPEN = 1.6;
const CLOSED = 0.4;
const lines = [...script.lines, ...script.screams];
type Line = (typeof lines)[number];
const cast = [...new Set(lines.map((l) => l.who))];
const still = () =>
  ({ facing: "right", mouth: "own", act: () => undefined }) as const;
const pose = playedBy(
  script,
  Object.fromEntries(cast.map((id) => [id, still])),
);
type Shown = Mouth | SpokenMouth | "own";
const FRAMES = Math.round(script.seconds * FPS);
const shown = new Map<CharacterId, Shown[]>(
  cast.map((id) => [
    id,
    Array.from({ length: FRAMES }, (_, i) => pose(i / FPS, id).mouth),
  ]),
);
const speaks = (it: Shown): it is SpokenMouth => typeof it === "object";
const faults: string[] = [];
const fault = (line: Line, what: string) =>
  faults.push(`"${line.id}" (${line.who}, ${line.at.toFixed(2)} s): ${what}`);

const isLips = (sound: string) => /^[MBP]$/.test(sound);

/** What is on screen in the middle of each sound that must be seen. */
let lips = 0,
  vowels = 0;
for (const line of lines) {
  const { spoken } = takeOf(line);
  if (!spoken) {
    fault(line, "nobody has said which sounds it is made of");
    continue;
  }
  const frames = shown.get(line.who)!;
  for (const [sound, a, b] of spoken.sounds) {
    const closes = isLips(sound);
    if ((!closes && !isStressed(sound)) || (b - a) * FPS <= SEEN) continue;
    const middle = line.at + (a + b) / 2,
      it = frames[Math.floor(middle * FPS)];
    if (closes) lips++;
    else vowels++;
    const open = speaks(it) ? it.form.open : 0;
    if (closes ? !speaks(it) || open > CLOSED : open < OPEN)
      fault(
        line,
        `${sound} at ${middle.toFixed(2)} s: the mouth is not ${closes ? "closed" : "open"}`,
      );
  }
}
/** When a mouth starts to do something, against when it is heard to. */
const offs: number[] = [];
function startsOnTime(
  line: Line,
  [heard, until]: readonly [number, number],
  what: string,
  does: (it: Shown) => boolean,
) {
  const frames = shown.get(line.who)!,
    middle = Math.floor(((heard + until) / 2) * FPS);
  // (From the middle of the sound outward.)
  let i = middle;
  for (let far = 1; far < 6 && !does(frames[i]); far++)
    i = [middle - far, middle + far].find((k) => does(frames[k])) ?? middle;
  while (i > 0 && does(frames[i - 1])) i--;
  const off = i - heard * FPS;
  offs.push(off);
  if (Math.abs(off) > OFF)
    fault(
      line,
      `${what} at ${heard.toFixed(2)} s, but the mouth does it ${off.toFixed(1)} frames from there`,
    );
}
/** Whether a phrase starts with this sound: a pause, or nothing, before it. */
const startsPhrase = (sounds: readonly SpokenSound[], i: number) =>
  !i || sounds[i][1] - sounds[i - 1][2] > PAUSE;
for (const line of lines) {
  const sounds = takeOf(line).spoken?.sounds ?? [];
  sounds.forEach(([sound, a, b], i) => {
    const paused = startsPhrase(sounds, i);
    // A phrase's first sound may be too brief to have its own mouth: it is said
    // with that of the vowel after it, as the D of "do" is with round lips.
    const [first, from, to] = sounds[Math.max(0, i - 1)];
    const within =
      !paused &&
      startsPhrase(sounds, i - 1) &&
      !isLips(first) &&
      (to - from) * FPS < BRIEF;
    const said = [line.at + (within ? from : a), line.at + b] as const;
    // (After a short pause the lips are together already, not at rest.)
    const short = i > 0 && a - sounds[i - 1][2] < SHORT_PAUSE;
    if (paused && !(short && isLips(sound)))
      startsOnTime(
        line,
        said,
        "it speaks",
        (it) => speaks(it) && !(short && it.shape === "closed"),
      );
    const seen = (isLips(sound) || isStressed(sound)) && (b - a) * FPS > SEEN;
    const [shape] = shapesOf(sound);
    // (Two alike in a row have one start, the first one's.)
    const goesOn = sounds
      .slice(Math.max(0, i - 2), i)
      .some(([name]) => shapesOf(name).at(-1) === shape);
    if (seen && !paused && !goesOn)
      startsOnTime(
        line,
        said,
        `"${shape}" for ${sound}`,
        (it) => speaks(it) && it.shape === shape,
      );
  });
}
let puckers = 0,
  pauses = 0;
for (const line of lines) {
  const sounds = takeOf(line).spoken?.sounds ?? [],
    frames = shown.get(line.who)!;
  sounds.forEach(([sound, a, b], i) => {
    const next = sounds[i + 1];
    if (!next) return;
    // (Said in less than two shapes' time, "was" is a single one.)
    const room = (next[2] - a) * FPS >= 2 * HELD;
    if (sound === "W" && isVowel(next[0]) && room) {
      puckers++;
      const first = Math.floor((line.at + a) * FPS) - OFF,
        last = Math.ceil((line.at + b) * FPS) + 1;
      const seen = frames
        .slice(first, last + 1)
        .filter((it) => speaks(it) && it.shape === "pucker").length;
      if (seen < HELD)
        fault(line, `W at ${(line.at + a).toFixed(2)} s has no pucker`);
    }
    if (next[1] - b > PAUSE) {
      pauses++;
      const middle = line.at + (b + next[1]) / 2,
        it = frames[Math.floor(middle * FPS)];
      if (speaks(it) && it.form.open > CLOSED)
        fault(line, `open in the pause at ${middle.toFixed(2)} s`);
    }
  });
}
/** Shapes that flicker, and mouths that move with no line. */
for (const id of cast) {
  const frames = shown.get(id)!;
  const own = lines.filter((l) => l.who === id);
  for (let i = 0; i < FRAMES;) {
    const it = frames[i];
    let end = i + 1;
    if (!speaks(it)) {
      i = end;
      continue;
    }
    while (end < FRAMES) {
      const next = frames[end];
      if (!speaks(next) || next.shape !== it.shape) break;
      end++;
    }
    const t = i / FPS,
      line = own.findLast((l) => l.at - 0.3 <= t);
    if (end - i < HELD && line)
      fault(line, `"${it.shape}" at ${t.toFixed(2)} s is held one frame`);
    const opens = frames.slice(i, end).map((it) => speaks(it) && it.form.open);
    // (Not the teeth: they are shut on their sound, however long it is.)
    const still = opens.slice(1, -1).every((it) => it === opens[1]);
    const moves = !["closed", "teeth", "bite", "tongue"].includes(it.shape);
    if (moves && line && end - i >= STILL && still)
      fault(
        line,
        `"${it.shape}" at ${t.toFixed(2)} s stands still for ${end - i} frames`,
      );
    const sounding = own.some((l) =>
      takeOf(l).spoken?.sounds.some(
        ([, a, b]) =>
          t < l.at + b + PAUSE + OFF / FPS && (end - 1) / FPS > l.at + a - 0.1,
      ),
    );
    if (!sounding)
      faults.push(`${id} at ${t.toFixed(2)} s: the mouth moves with no line`);
    i = end;
  }
}
const range = [Math.min(...offs), Math.max(...offs)].map((v) => v.toFixed(1));
console.log(
  `${offs.length} starts, ${range.join(" to ")} frames from their sound`,
);
for (const it of faults) console.log(`BROKEN ${it}`);
console.log(
  `${lines.length} lines: ${lips} closed lips, ${vowels} big vowels, ${puckers} puckers, ${pauses} pauses; ${faults.length} faults`,
);
if (faults.length) process.exitCode = 1;
