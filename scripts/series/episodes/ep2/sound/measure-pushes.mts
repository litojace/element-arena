/**
 * What try-pushes.mts wrote, measured, as nobody here can listen:
 *   npx tsx scripts/series/episodes/ep2/sound/measure-pushes.mts <folder>/<name> [first shot] [last shot]
 * Tells for each shot how loud voice, music and effects are and how many notes
 * start in a second; under every spoken phrase how far the music is below the
 * voice where words live; whether a hit falls on each hit of the picture; and
 * where nothing may be played. Fails where a rule is broken.
 */
import { basename, join } from "node:path";
import { takeOf } from "../../../engine/speech";
import { RATE, samples, toDb } from "../../../sound/dsp";
import { between, onPhone, together, windows } from "../../../sound/heard";
import { SPOKEN_DB } from "../../../sound/beside-voice";
import type { Stem, Stereo } from "../../../sound/mix";
import { readWav } from "../../../sound/wav";
import { labelOf } from "../plan/shots";
import { theShot, timedShots } from "../plan/timed";
import { kitchenAs, pushesAs } from "./pushes";
import { EPISODE_2 } from "./script";

const [work, firstShot = "23", lastShot = "37"] = process.argv.slice(2);
if (!work) throw new Error("Say a folder try-pushes.mts wrote to");
/** Where words live, in Hz; there the music stays so far under them, in dB. */
const WORDS = { from: 300, to: 3000 } as const,
  UNDER_WORDS = -12;
/** A hit may be so far off its picture (a frame at 24 a second), in seconds. */
const OFF_BY = 0.042;
/** Nothing is played: beside a voice in dB, once the hall is still. In a breath
 *  so short its last echo is there. */
const NOTHING = -38,
  LAST_ECHO = -26;

const starts = theShot(Number(firstShot)).at,
  ends = theShot(Number(lastShot)).at + theShot(Number(lastShot)).lasts,
  scored = basename(work) !== "today",
  stem = (name: Stem) => readWav(join(work, `stem-${name}.wav`));
const music = stem("music"),
  voice = stem("voice"),
  others = [stem("sounds"), stem("beds")] as const;
const onBoth = ([l, r]: Stereo, f: (ear: Float32Array) => Float32Array) =>
  [f(l), f(r)] as const;
const heard = (it: Stereo) =>
  windows(onBoth(it, onPhone), 0, it[0].length / RATE).map(({ t, db }) => ({
    ...{ t, db: db - SPOKEN_DB },
  }));
const loud = {
  voice: heard(voice),
  music: heard(music),
  sounds: heard(others[0]),
  beds: heard(others[1]),
};
/** When a note starts: the music grows by so much from one 5 ms to the next
 *  few, over what it was. */
function startsOf([left, right]: Stereo) {
  const size = samples(0.005),
    power = Array.from({ length: Math.floor(left.length / size) }, (_, n) => {
      let sum = 1e-9;
      for (let i = n * size; i < (n + 1) * size; i++)
        sum += (left[i] + right[i]) ** 2;
      return 10 * Math.log10(sum / size);
    });
  const found: { t: number; grows: number }[] = [];
  for (let n = 6; n < power.length - 4; n++) {
    const was = Math.max(power[n - 1], power[n - 2], power[n - 3]),
      now = Math.max(power[n], power[n + 1], power[n + 2]);
    if (now > -48 && now - was > 3.5) {
      found.push({ t: (n * size) / RATE, grows: now - was });
      n += 9;
    }
  }
  return found;
}
const notes = startsOf(music);
const wrong: string[] = [];
/** What of the score is in this stretch (its moments are the same in both). */
const cues = [kitchenAs("caper"), ...pushesAs("caper")].filter(
  ({ from }) => from >= starts && from < ends,
);
const most = (list: readonly { db: number }[]) => {
  const top = Math.max(...list.map(({ db }) => db));
  return (top < -60 ? "·" : top.toFixed(0)).padStart(6);
};
console.log("shot  voice music sounds beds  music's mean  notes/s");
for (const { number, at, lasts } of timedShots()) {
  if (at < starts || at >= ends) continue;
  const own = ({ t }: { t: number }) =>
    t >= at - starts && t < at - starts + lasts - 0.05;
  const mean = together(loud.music.filter(own));
  console.log(
    `${labelOf(number).padStart(4)}${Object.values(loud)
      .map((list) => most(list.filter(own)))
      .join(
        "",
      )}${(mean < -60 ? "·" : mean.toFixed(1)).padStart(12)}${(notes.filter(own).length / lasts).toFixed(1).padStart(9)}`,
  );
}
const inWords = (it: Stereo) =>
  windows(
    onBoth(it, (ear) => between(ear, WORDS.from, WORDS.to)),
    0,
    it[0].length / RATE,
  );
const [said, played, rest] = [
  inWords(voice),
  inWords(music),
  others.map(inWords),
];
console.log("under words, 300 to 3000 Hz, beside that voice:");
for (const line of EPISODE_2.lines) {
  const from = line.at - starts;
  if (from < 0 || line.at > ends) continue;
  const phrases = takeOf(line).phrases,
    within = ({ t }: { t: number }) =>
      phrases.some(([a, b]) => t >= from + a && t + 0.05 < from + b),
    speech = together(said.filter(within)),
    under = (list: readonly { t: number; db: number }[]) =>
      together(list.filter(within)) - speech;
  const db = under(played);
  console.log(
    `  ${line.id.padEnd(18)} music ${db < -60 ? "none" : db.toFixed(1)}, effects ${under(rest[0]).toFixed(1)}, beds ${under(rest[1]).toFixed(1)}`,
  );
  if (db > UNDER_WORDS)
    wrong.push(
      `"${line.id}": music ${db.toFixed(1)} dB under it, at most ${UNDER_WORDS}`,
    );
}
if (scored) {
  /** These are no hits: a player comes in, or all fall silent. */
  const quiet = new Set([
    ...["hush", "whichOne", "leaves", "harder", "tooLate", "dead"],
  ]);
  console.log("hits of the picture, and how far off the music's are (ms):");
  for (const { marks } of cues)
    console.log(
      "  " +
        Object.entries(marks!)
          .filter(([name]) => !quiet.has(name))
          .map(([name, at]) => {
            const off = Math.min(
              ...notes.map(({ t }) => t - (at - starts)).map(Math.abs),
            );
            if (off > OFF_BY)
              wrong.push(`no note on "${name}" (${off.toFixed(2)} s)`);
            return `${name} ${(off * 1000).toFixed(0)}`;
          })
          .join(", "),
    );
  const moment = Object.fromEntries(
      cues.map(({ piece, marks }) => [piece, marks!]),
    ),
    kitchen = moment["caper-kitchen"],
    first = moment["caper-first-push"],
    second = moment["caper-second-push"];
  const still = [
    ...(kitchen
      ? [
          [
            'after "BAKING!"',
            kitchen.dead + 0.6,
            theShot(24).at,
            NOTHING,
          ] as const,
        ]
      : []),
    ...(first
      ? [
          [
            "the breath before the flour",
            first.hush + 0.1,
            first.bursts,
            LAST_ECHO,
          ] as const,
        ]
      : []),
    ...(second
      ? [
          ["Which one?", second.whichOne + 0.5, second.heels, NOTHING] as const,
          [
            "the breath before the blast",
            second.hush + 0.1,
            second.bursts,
            LAST_ECHO,
          ] as const,
        ]
      : []),
  ];
  for (const [what, from, to, limit] of still) {
    const list = loud.music.filter(
        ({ t }) => t >= from - starts && t + 0.1 <= to - starts + 1e-3,
      ),
      top = Math.max(...list.map(({ db }) => db));
    console.log(`${what}: music ${top.toFixed(0)} dB at most`);
    if (top > limit) wrong.push(`${what}: music plays, ${top.toFixed(0)} dB`);
  }
}
/** How its sound is parted: lows a phone doesn't give, words, what hisses. */
const share = (from: number, to: number) => {
  const part = together(
    windows(
      onBoth(music, (ear) => between(ear, from, to)),
      0,
      music[0].length / RATE,
    ),
  );
  return part.toFixed(1);
};
console.log(
  `music by pitch (dB): 40-200 Hz ${share(40, 200)}, 200-300 ${share(200, 300)}, 300-1000 ${share(300, 1000)}, 1-3 kHz ${share(1000, 3000)}, 3-8 kHz ${share(3000, 8000)}, over ${share(8000, 18000)}`,
);
/** What a phone has of its lows while nobody speaks. */
const speaks = (t: number) =>
  EPISODE_2.lines.some((line) =>
    takeOf(line).phrases.some(
      ([a, b]) =>
        t + 0.1 > line.at - starts + a - 0.1 && t < line.at - starts + b + 0.1,
    ),
  );
const alone = (from: number, to: number) =>
  together(
    windows(
      onBoth(music, (ear) => between(ear, from, to)),
      0,
      music[0].length / RATE,
    ).filter(({ t, db }) => !speaks(t) && db > -60),
  ).toFixed(1);
console.log(
  `nobody speaks: music under 200 Hz ${alone(40, 200)}, 200-500 Hz ${alone(200, 500)}`,
);
const jumps = music.map((ear) =>
  ear.reduce(
    (top, v, i) => (i ? Math.max(top, Math.abs(v - ear[i - 1])) : 0),
    0,
  ),
);
console.log(
  `music's steepest step ${toDb(Math.max(...jumps)).toFixed(1)} dB; loudest ${toDb(music.reduce((top, ear) => ear.reduce((k, v) => Math.max(k, Math.abs(v)), top), 0)).toFixed(1)} dB`,
);
for (const it of wrong) console.log(`WRONG ${it}`);
if (wrong.length) process.exitCode = 1;
