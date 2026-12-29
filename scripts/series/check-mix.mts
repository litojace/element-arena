/**
 * The beds against the voices and the music, as a phone's speaker gives them:
 *   npx tsx scripts/series/check-mix.mts <work folder>
 * For each stretch of a bed, in dB of the finished sound: alone, and under
 * words. Fails if one cannot be heard, or is louder than the owner wants it
 * (28 Dec), alone or under words; and if a comic sound falls on a word.
 */
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { EPISODE_1 } from "./episodes/ep1/episode";
import type { SceneScript } from "./engine/scene";
import { takeOf } from "./engine/speech";
import { BEDS } from "./sound/beds";
import { isComic } from "./sound/foley-comic";
import { between, onPhone, SPEECH, together, windows } from "./sound/heard";
import { RAISED_DB } from "./sound/loudness";
import { mixScene, type Stereo } from "./sound/mix";
import { callsOut } from "./sound/nature";
import { speakerFrom } from "./sound/takes";
import { readWav } from "./sound/wav";

const [work] = process.argv.slice(2);
if (!work) throw new Error("Say the folder render-sound.mts wrote to");
const TAKES = fileURLToPath(new URL("./episodes/ep1/takes", import.meta.url));
/** Under the voices a bed is this far, in dB on a phone: nearer it is louder
 *  than the rain the owner chose (28 Dec, in the doorway: 14.4 alone, 15 under
 *  words); farther it is not heard at all. */
const UNDER = { alone: 14, words: 14.5, most: 38 } as const;
/** Close thunder is a moment of the story: check-nature.mts holds it. */
const STRIKES = "thunder-near";

/** This one is meant to be next to nothing: check-silence.mts holds it. */
const TRACE = "trace-of-air";
/** In a stretch shorter than this a bird need not call, in seconds. */
const CALLS_WITHIN_S = 3;

const { script } = EPISODE_1;
const speak = speakerFrom(TAKES);
const phone = ([left, right]: Stereo): Stereo => [
  onPhone(left),
  onPhone(right),
];
/** What the whole was raised by when it was leveled. */
const raised = RAISED_DB;

const inSpeech = ([left, right]: Stereo): Stereo => [
  between(left, SPEECH.from, SPEECH.to),
  between(right, SPEECH.from, SPEECH.to),
];
const words = script.lines.map((line) => {
  const { sound, at } = speak(line);
  return { from: at, to: at + sound.length / 48_000 };
});
const talks = (t: number) => words.some((w) => t > w.from - 0.1 && t < w.to);
const heard = (name: string, through = phone) =>
  windows(
    through(readWav(join(work, `stem-${name}.wav`))),
    0,
    script.seconds,
  ).map((w) => ({ ...w, db: w.db + raised }));
const voices = together(heard("voice").filter((w) => talks(w.t) && w.db > -45));
const spoken = heard("voice"),
  clear = together(
    heard("voice", inSpeech).filter((w, i) => talks(w.t) && spoken[i].db > -45),
  );
const music = heard("music");
console.log(
  `voices: ${voices.toFixed(1)} dB, at 1-4 kHz ${clear.toFixed(1)} (raised ${raised.toFixed(1)})`,
);

const loudest = (list: readonly { db: number }[]) =>
  Math.max(...list.map((w) => w.db));
/** The film with everything silent but one kind of sound. */
const only = (kind: string): SceneScript => ({
  ...script,
  music: [],
  sounds: script.sounds.map((s) => (s.kind === kind ? s : { ...s, loud: 0 })),
});
/** What of a bed tells how loud it is: all of it, or of birds the calls, not
 *  the quiet between them. */
const CALLS_DB = 10;
function soundsIn(kind: string, list: ReturnType<typeof windows>) {
  if (!callsOut(kind)) return list;
  const top = loudest(list);
  return list.filter(({ db }) => db > top - CALLS_DB);
}
const clock = (t: number) =>
  `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
const say = (db: number) =>
  Number.isNaN(db) ? "    -" : db.toFixed(1).padStart(5);
let broken = 0;
for (const kind of Object.keys(BEDS)) {
  const { whole, stems } = mixScene(only(kind), speak);
  const bed: Stereo = [0, 1].map((side) =>
    whole[side].map((v, i) => v - stems.voice[side][i]),
  ) as unknown as Stereo;
  const all = windows(bed, 0, script.seconds),
    small = windows(phone(bed), 0, script.seconds),
    where = windows(inSpeech(bed), 0, script.seconds);
  for (const part of EPISODE_1.parts) {
    const inPart = (w: { t: number }) => w.t >= part.start && w.t < part.end;
    const of = (list: typeof all, when: (t: number) => boolean) =>
      together(
        soundsIn(
          kind,
          list.filter((w, i) => inPart(w) && when(w.t) && all[i].db > -75),
        ),
      ) + raised;
    const alone = of(small, (t) => !talks(t)),
      under = of(small, talks),
      speech = of(where, talks);
    if (Number.isNaN(alone) && Number.isNaN(under)) continue;
    const tune = together(music.filter((w) => inPart(w) && w.db > -60));
    const best = voices - (Number.isNaN(alone) ? under : alone);
    const lasts = all.filter((w) => inPart(w) && w.db > -75).length * 0.1;
    const mayBeFaint =
      kind === TRACE || (callsOut(kind) && lasts < CALLS_WITHIN_S);
    const faults = [
      best > UNDER.most && !mayBeFaint && "is not heard",
      kind !== STRIKES && voices - alone < UNDER.alone && "is too loud",
      voices - under < UNDER.words && "pushes into the voices",
      clear - speech < UNDER.words && "is where speech lives",
    ].filter(Boolean);
    broken += faults.length;
    console.log(
      `${faults.length ? "BROKEN" : "ok    "} ${kind.padEnd(8)} ${clock(part.start)}-${clock(part.end)} full range ${say(of(all, (t) => !talks(t)))}, phone ${say(alone)}, under words ${say(under)} (1-4 kHz ${say(speech)}), music ${say(tune)}${faults.map((f) => `; ${f}`).join("")}`,
    );
  }
}

/** A comic sound is about as loud as a voice, never over one, and never where
 *  the film holds its breath. */
const COMIC = { least: -12, most: 2 } as const;
/** What is left of one this far under its loudest may ring into a word, in dB. */
const FAINT = 14;
/** Words themselves, not the quiet at the ends of their files. */
const isSpoken = (t: number) =>
  script.lines.some(
    (l) => t + 0.05 > l.at && t + 0.05 < l.at + takeOf(l).seconds,
  );
/** From here on nothing is a joke. */
const TENSE_FROM = script.seconds - 20;
const voiceTop = together(
  words.map(({ from, to }) => ({
    db: loudest(heard("voice").filter((w) => w.t >= from && w.t < to)),
  })),
);
console.log(`a line at its loudest: ${voiceTop.toFixed(1)} dB`);
for (const comic of script.sounds.filter((s) => isComic(s.kind))) {
  const { stems } = mixScene(only(comic.kind), speak);
  const list = windows(phone(stems.sounds), 0, script.seconds).map((w) => ({
    t: w.t,
    db: w.db + raised,
  }));
  const top = loudest(list),
    sounds = list.filter((w) => w.db > top - 25);
  const [from, to] = [sounds[0].t, sounds.at(-1)!.t + 0.1];
  const faults = [
    list.some((w) => w.db > top - FAINT && isSpoken(w.t)) && "is over a word",
    (top - voiceTop < COMIC.least || top - voiceTop > COMIC.most) &&
      "is not as loud as a voice",
    to > TENSE_FROM && "is where nothing is a joke",
  ].filter(Boolean);
  broken += faults.length;
  console.log(
    `${faults.length ? "BROKEN" : "ok    "} ${comic.kind.padEnd(15)} ${clock(comic.at)}, heard ${clock(from)}-${clock(to)}, ${(top - voiceTop).toFixed(1)} dB to a line${faults.map((f) => `; ${f}`).join("")}`,
  );
}
if (broken) process.exitCode = 1;
