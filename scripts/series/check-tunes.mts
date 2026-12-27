/**
 * How each piece of music ends, measured in the finished music track:
 *   npx tsx scripts/series/check-tunes.mts <work folder>
 * For each: when its last note starts, when it has died away, and the next
 * change of scene. Fails if a closing note is cut, if a scene leaves before
 * it has been heard, or if two pieces play at once.
 */
import { join } from "node:path";
import { voiceStyleFrom } from "./engine/voice-style";
import { episode1 } from "./episodes/ep1/episode";
import { samples } from "./sound/dsp";
import { playMusic } from "./sound/music";
import { readWav } from "./sound/wav";

const [work] = process.argv.slice(2);
if (!work) throw new Error("Say the folder that holds stem-music.wav");
/** Gone: this far under the last note at its loudest, in dB. */
const GONE_DB = 40;
/** The least a scene stays after a last note starts, in seconds. */
const HOLDS = 0.5;
const WINDOW = 0.05;

const { script, parts } = episode1(voiceStyleFrom());
const [left, right] = readWav(join(work, "stem-music.wav"));
/** How loud the music is just after `t`. */
function loudAt(t: number) {
  let sum = 0;
  const from = samples(t),
    to = Math.min(samples(t + WINDOW), left.length);
  for (let i = from; i < to; i++) sum += left[i] ** 2 + right[i] ** 2;
  return 10 * Math.log10(sum / Math.max(1, to - from) + 1e-12);
}
const clock = (t: number) =>
  `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, "0")}`;

let broken = 0;
let before = 0;
for (const cue of script.music) {
  const part = parts.find((p) => cue.from >= p.start && cue.from < p.end)!;
  if (cue.stops) {
    console.log(`       ${cue.piece}: stops at ${clock(cue.to)}, on purpose`);
    before = cue.to;
    continue;
  }
  const lastNote = cue.from + playMusic(cue).lastNote;
  const until = Math.min(cue.to, script.seconds);
  let top = -Infinity,
    gone = lastNote;
  for (let t = lastNote; t < lastNote + 0.3; t += WINDOW)
    top = Math.max(top, loudAt(t));
  for (let t = lastNote; t < until; t += WINDOW)
    if (loudAt(t) > top - GONE_DB) gone = t + WINDOW;
  const faults = [
    gone > until - WINDOW && "is cut while it rings",
    cue.to > script.seconds && "outlasts the film",
    part.end - lastNote < HOLDS && "leaves the scene no beat after it",
    cue.from < before && "starts over the piece before it",
  ].filter(Boolean);
  broken += faults.length;
  before = cue.to;
  console.log(
    `${faults.length ? "BROKEN" : "ok    "} ${cue.piece}: last note ${clock(lastNote)}, gone ${clock(gone)}, cut ${clock(part.end)} (${(part.end - lastNote).toFixed(2)} s after the note)${faults.map((f) => `; ${f}`).join("")}`,
  );
}
if (broken) process.exitCode = 1;
