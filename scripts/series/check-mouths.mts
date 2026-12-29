/**
 * Does whoever has a line say its words (engine/lip-sync.ts)?
 *   npx tsx scripts/series/check-mouths.mts
 * Every line and cry of the film, said by actors who keep their own mouths:
 * - lips are closed at every M, B and P longer than two frames, and the mouth
 *   is open at every big vowel, each within two frames of its sound;
 * - lips start to close, and a mouth starts to speak, within two frames of when
 *   it is heard;
 * - no shape is held for less than two frames;
 * - the mouth rests when nobody speaks.
 */
import type { CharacterId } from "@arena/shared";
import type { Mouth } from "./engine/talking-heads";
import { isStressed } from "./engine/lip-shapes";
import { PAUSE, type SpokenMouth } from "./engine/lip-sync";
import { playedBy } from "./engine/played-by";
import { FPS } from "./engine/scene";
import { takeOf } from "./engine/speech";
import { EPISODE_1 } from "./episodes/ep1/episode";

const { script } = EPISODE_1;
/** How far a mouth may be from its sound, in frames. */
const OFF = 2;
/** Shorter than this, a sound may pass unseen, in frames. */
const SEEN = 2;
/** No shape is held for less, in frames (said here again on purpose: this
 *  checks the planner, so it does not ask it). */
const HELD = 2;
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

/** How many frames from the sound the mouth does what it should; none if it
 *  never does near it. */
function offset(
  frames: readonly Shown[],
  from: number,
  to: number,
  does: (it: SpokenMouth) => boolean,
) {
  const first = Math.round(from * FPS),
    last = Math.max(first, Math.round(to * FPS) - 1);
  for (let off = 0; off <= OFF; off++)
    for (let i = first - off; i <= last + off; i++) {
      const it = frames[i];
      if (it && speaks(it) && does(it))
        return i < first ? i - first : i > last ? i - last : 0;
    }
  return undefined;
}

let lips = 0,
  vowels = 0,
  exact = 0;
for (const line of lines) {
  const { spoken } = takeOf(line);
  if (!spoken) {
    fault(line, "nobody has said which sounds it is made of");
    continue;
  }
  const frames = shown.get(line.who)!;
  for (const [sound, a, b] of spoken.sounds) {
    const from = line.at + a,
      to = line.at + b,
      closes = /^[MBP]$/.test(sound);
    if (!closes && !isStressed(sound)) continue;
    if ((b - a) * FPS <= SEEN) continue;
    const off = offset(frames, from, to, (it) =>
      closes ? it.form.open <= CLOSED : it.form.open >= OPEN,
    );
    if (closes) lips++;
    else vowels++;
    if (off === 0) exact++;
    if (off === undefined)
      fault(
        line,
        `${sound} at ${from.toFixed(2)} s: the mouth is never ${closes ? "closed" : "open"}`,
      );
  }
}
/** When a mouth starts to do something, against when it is heard to. */
let starts = 0;
const spread = new Map<number, number>();
function startsOnTime(
  line: Line,
  heard: number,
  what: string,
  does: (it: Shown) => boolean,
) {
  const frames = shown.get(line.who)!,
    at = Math.round(heard * FPS);
  let i = at;
  while (i < at + 6 && !does(frames[i])) i++;
  while (i > 0 && does(frames[i - 1])) i--;
  starts++;
  spread.set(i - at, (spread.get(i - at) ?? 0) + 1);
  if (Math.abs(i - at) > OFF)
    fault(
      line,
      `${what} at ${heard.toFixed(2)} s, but the mouth does it ${i - at} frames off`,
    );
}
for (const line of lines) {
  const sounds = takeOf(line).spoken?.sounds ?? [];
  sounds.forEach(([sound, a, b], i) => {
    const before = sounds[i - 1];
    const paused = !before || a - before[2] > PAUSE + 2 / FPS;
    if (paused) startsOnTime(line, line.at + a, "it speaks", speaks);
    const again = before && !paused && /^[MBP]$/.test(before[0]);
    if (/^[MBP]$/.test(sound) && !again && (b - a) * FPS > SEEN)
      startsOnTime(
        line,
        line.at + a,
        `lips close for ${sound}`,
        (it) => speaks(it) && it.shape === "closed",
      );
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
const offs = [...spread]
  .sort(([a], [b]) => a - b)
  .map(([off, n]) => `${n} at ${off}`)
  .join(", ");
console.log(`${starts} starts, in frames from the sound: ${offs}`);
for (const it of faults) console.log(`BROKEN ${it}`);
console.log(
  `${lines.length} lines: ${lips} closed lips, ${vowels} big vowels, ${exact} of them on their sound, the rest within ${OFF} frames; ${faults.length} faults`,
);
if (faults.length) process.exitCode = 1;
