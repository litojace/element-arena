/**
 * Episode 3's sound against its own plan, as a phone gives it:
 *   npx tsx scripts/series/episodes/ep3/sound/check-sound.mts <folder render-sound.mts wrote to>
 * Tells for each shot how loud voices, music, sounds and what is behind them
 * get (dB beside a spoken line). Fails if music plays round a knock or in a
 * shot that has none, if anything pushes into a word, if the roof is ever dead
 * before the last picture, or if a peak passes the ceiling.
 */
import { join } from "node:path";
import { takeOf } from "../../../engine/speech";
import { SPOKEN_DB } from "../../../sound/beside-voice";
import { toDb } from "../../../sound/dsp";
import { onPhone, together, windows } from "../../../sound/heard";
import type { Stem } from "../../../sound/mix";
import { readWav } from "../../../sound/wav";
import { LAST_SHOT } from "../film/the-end";
import { CUT_SHOTS, cutShot } from "../plan/cut";
import { ARRIVING, DARK, onTheFilm, THE_REST } from "./library-cues";
import { EPISODE_3 } from "./script";

const [work] = process.argv.slice(2);
if (!work) throw new Error("Say the folder render-sound.mts wrote to");

/** In dB beside a voice: everything but the voice, while somebody speaks. */
const OTHERS_UNDER_WORDS = -8;
/** Nobody hears this, beside a voice. */
const NOTHING = -48;
const DEAD_DB = -62;
const CEILING_DB = -1.5;
/** So long each number is taken over, in seconds (windows). */
const WINDOW_S = 0.1;

interface Window {
  t: number;
  db: number;
}
const heard = (stem: Stem): Window[] => {
  const [left, right] = readWav(join(work, `stem-${stem}.wav`));
  return windows([onPhone(left), onPhone(right)], 0, EPISODE_3.seconds).map(
    ({ t, db }) => ({ t, db: db - SPOKEN_DB }),
  );
};
const stems = {
  voice: heard("voice"),
  music: heard("music"),
  sounds: heard("sounds"),
  beds: heard("beds"),
};
const loudest = (list: readonly Window[]) =>
  Math.max(-Infinity, ...list.map(({ db }) => db));
const within = (from: number, to: number) => (list: readonly Window[]) =>
  list.filter(({ t }) => t >= from && t + WINDOW_S <= to);
const wrong: string[] = [];
/** Our own pieces, and the library's. */
const cues = [
  ...EPISODE_3.music,
  ...[...ARRIVING, ...THE_REST, ...DARK].map(onTheFilm),
];

console.log("shot      at  voice music sounds behind (loudest 0.1 s)");
const cell = (db: number) => (db < -60 ? "·" : db.toFixed(0)).padStart(6);
for (const { name, at, lasts } of CUT_SHOTS) {
  const here = within(at, at + lasts);
  console.log(
    name.padStart(4) +
      at.toFixed(1).padStart(8) +
      Object.values(stems)
        .map((list) => cell(loudest(here(list))))
        .join(""),
  );
  const plays = cues.some(
      (cue) => cue.from < at + lasts - 0.01 && cue.to > at + 0.01,
    ),
    music = loudest(here(stems.music));
  if (!plays && music > NOTHING)
    wrong.push(`shot ${name} has no music, and it is ${music.toFixed(0)} dB`);
}
for (const line of EPISODE_3.lines)
  takeOf(line).phrases.forEach(([a, b], i) => {
    const during = within(line.at + a, line.at + b);
    for (const stem of ["music", "sounds", "beds"] as const) {
      const list = during(stems[stem]),
        db = list.length ? together(list) : -Infinity;
      if (db > OTHERS_UNDER_WORDS)
        wrong.push(
          `"${line.id}" at ${line.at.toFixed(1)}, phrase ${i + 1}: ${stem} ${db.toFixed(1)} dB, at most ${OTHERS_UNDER_WORDS}`,
        );
    }
  });
for (const { kind, at } of EPISODE_3.sounds) {
  if (kind !== "box-knock") continue;
  const music = loudest(within(at - 0.5, at + 0.6)(stems.music));
  if (music > NOTHING)
    wrong.push(
      `music at the knock of ${at.toFixed(1)} s: ${music.toFixed(0)} dB`,
    );
}
const whole = readWav(join(work, "sound.wav")),
  dead = windows(whole, 0, cutShot(LAST_SHOT).at).filter(
    ({ db }) => db < DEAD_DB,
  );
if (dead.length)
  wrong.push(
    `nothing at all is heard ${dead.length} times, first at ${dead[0].t.toFixed(1)} s (${dead[0].db.toFixed(0)} dB)`,
  );
let peak = 0;
for (const ear of whole)
  for (const v of ear) peak = Math.max(peak, Math.abs(v));
console.log(`peak ${toDb(peak).toFixed(1)} dBFS`);
if (toDb(peak) > CEILING_DB) wrong.push(`peak ${toDb(peak).toFixed(1)} dBFS`);
for (const it of wrong) console.log(`WRONG ${it}`);
if (wrong.length) process.exitCode = 1;
