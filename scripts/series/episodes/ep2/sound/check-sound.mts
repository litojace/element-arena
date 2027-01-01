/**
 * Episode 2's sound against its own plan, as a phone gives it:
 *   npx tsx scripts/series/episodes/ep2/sound/check-sound.mts <folder render-sound.mts wrote to>
 * Tells for each shot how loud voices, music, sounds and what goes on behind
 * them are (dB beside a spoken line). Fails if music plays round a knock or in
 * the dark, is too loud under words or between them, or anything pushes into
 * a word; if the room is ever dead before the last picture; or a peak passes
 * the ceiling.
 */
import { join } from "node:path";
import { takeOf } from "../../../engine/speech";
import { toDb } from "../../../sound/dsp";
import { onPhone, together, windows } from "../../../sound/heard";
import { SPOKEN_DB } from "../../../sound/beside-voice";
import type { Stem, Stereo } from "../../../sound/mix";
import { readWav } from "../../../sound/wav";
import { labelOf } from "../plan/shots";
import { clock, theShot, timedShots } from "../plan/timed";
import { EPISODE_2 } from "./script";

const [work] = process.argv.slice(2);
if (!work) throw new Error("Say the folder render-sound.mts wrote to");

/** In dB beside a voice. */
const MUSIC = { underWords: -12, between: -7 } as const;
/** The series' own tune closes the last picture, where nobody speaks: as loud
 *  as at the end of episode 1. */
const END_TUNE = { shot: 64, most: -5 } as const;
/** Everything but the voice, while somebody speaks. */
const OTHERS_UNDER_WORDS = -7;
/** The dark: nobody hears music, and the room is a trace of air. */
const DARK = { from: 58, to: 59, room: -34 } as const;
const DEAD_DB = -62;
const CEILING_DB = -1.5;

const shots = timedShots(),
  startOf = (shot: number) => theShot(shot, shots).at,
  endOf = (shot: number) => startOf(shot) + theShot(shot, shots).lasts;
const heard = (stem: Stem) => {
  const [left, right] = readWav(join(work, `stem-${stem}.wav`));
  const phone: Stereo = [onPhone(left), onPhone(right)];
  return windows(phone, 0, EPISODE_2.seconds).map(({ t, db }) => ({
    ...{ t, db: db - SPOKEN_DB },
  }));
};
const stems = {
  voice: heard("voice"),
  music: heard("music"),
  sounds: heard("sounds"),
  beds: heard("beds"),
};
const said = EPISODE_2.lines.map((line) => ({
  ...{ id: line.id, from: line.at, to: line.at + takeOf(line).seconds },
  phrases: takeOf(line).phrases.map(([a, b]) => [line.at + a, line.at + b]),
}));
const spoken = (t: number) =>
  said.some(({ phrases }) =>
    phrases.some(([a, b]) => t + 0.05 > a && t + 0.05 < b),
  );
const talk = (t: number) =>
  said.some(({ from, to }) => t > from - 0.4 && t < to + 1);
const wrong: string[] = [];
const over = (
  what: string,
  list: readonly { t: number; db: number }[],
  most: number,
) => {
  const db = together(list);
  if (db > most) wrong.push(`${what}: ${db.toFixed(1)} dB, at most ${most}`);
};

const say = (list: readonly { db: number }[]) => {
  const top = Math.max(...list.map(({ db }) => db));
  return (top < -60 ? "·" : top.toFixed(0)).padStart(5);
};
console.log("shot  at      voice music sounds behind (loudest 0.1 s)");
for (const { number, at, lasts } of shots) {
  const of = (list: typeof stems.voice, when = (_: number) => true) =>
    list.filter(({ t }) => t >= at && t < at + lasts - 0.05 && when(t));
  console.log(
    `${labelOf(number).padStart(4)}  ${clock(at).padEnd(7)}${say(of(stems.voice))}${say(of(stems.music))}${say(of(stems.sounds))}${say(of(stems.beds))}`,
  );
  const name = `shot ${number}, music`;
  const playing = (list: typeof stems.voice) => list.filter((w) => w.db > -45);
  over(
    `${name} under words`,
    playing(of(stems.music, spoken)),
    MUSIC.underWords,
  );
  over(
    `${name} between words`,
    playing(of(stems.music, (t) => !talk(t))),
    number === END_TUNE.shot ? END_TUNE.most : MUSIC.between,
  );
}
for (const { id, phrases } of said)
  phrases.forEach(([a, b], i) => {
    const within = (t: number) => t >= a && t + 0.05 < b;
    over(
      `"${id}", phrase ${i + 1}: what else is heard`,
      (["music", "sounds", "beds"] as const)
        .flatMap((stem) => {
          const list = stems[stem].filter(({ t }) => within(t));
          return list.length ? [{ t: a, db: together(list) }] : [];
        })
        .sort((x, y) => y.db - x.db)
        .slice(0, 1),
      OTHERS_UNDER_WORDS,
    );
  });
for (const { kind, at } of EPISODE_2.sounds)
  if (kind === "box-knock")
    over(
      `music at the knock of ${clock(at)}`,
      stems.music.filter(({ t }) => t > at - 0.5 && t < at + 1),
      -60,
    );
const inDark = ({ t }: { t: number }) =>
  t > startOf(DARK.from) + 0.1 && t < endOf(DARK.to) - 0.1;
over("music in the dark", stems.music.filter(inDark), -60);
over("the room in the dark", stems.beds.filter(inDark), DARK.room);

const whole = readWav(join(work, "sound.wav")),
  quiet = windows(whole, 0, startOf(64) - 0.1).filter(({ db }) => db < DEAD_DB);
if (quiet.length)
  wrong.push(
    `nothing at all is heard at ${quiet
      .slice(0, 5)
      .map(({ t, db }) => `${clock(t)} (${db.toFixed(0)})`)
      .join(", ")}${quiet.length > 5 ? `… ${quiet.length} times` : ""}`,
  );
let peak = 0;
for (const ear of whole)
  for (const v of ear) peak = Math.max(peak, Math.abs(v));
console.log(`peak ${toDb(peak).toFixed(1)} dBFS`);
if (toDb(peak) > CEILING_DB) wrong.push(`peak ${toDb(peak).toFixed(1)} dBFS`);
for (const it of wrong) console.log(`WRONG ${it}`);
if (wrong.length) process.exitCode = 1;
