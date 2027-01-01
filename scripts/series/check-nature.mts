/**
 * The recordings of thunder, rain and birds, and where they fall in the film:
 *   npx tsx scripts/series/check-nature.mts <work folder>
 * Fails if one has too little that a phone gives; if a close clap comes before
 * its flash has gone by, or long after, or on a word, or so loud that somebody
 * jumps.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { EPISODE_1 } from "./episodes/ep1/episode";
import {
  BOX_ALONE,
  ROARS_DB,
  THE_BOX_ALONE,
} from "./episodes/ep1/the-box-alone";
import { BEATS, FIRST_KNOCK } from "./episodes/ep1/first-knock";
import type { SceneScript } from "./engine/scene";
import { takeOf } from "./engine/speech";
import { layBeds } from "./sound/beds";
import { filter, RATE, toDb } from "./sound/dsp";
import { onPhone, together, windows } from "./sound/heard";
import { RAISED_DB } from "./sound/loudness";
import { BEDS_LEVEL, type Stereo } from "./sound/mix";
import { callsOut, type Nature, natureFrom } from "./sound/nature";
import { readWav } from "./sound/wav";

const [work] = process.argv.slice(2);
if (!work) throw new Error("Say the folder render-sound.mts wrote to");
let broken = 0;
function report(what: string, faults: readonly (string | false)[]) {
  const bad = faults.filter(Boolean);
  broken += bad.length;
  console.log([bad.length ? "BROKEN" : "ok    ", what, ...bad].join("; "));
}

/** Of all its sound, at least this much lies between 250 and 1000 Hz, in dB:
 *  what a phone's speaker gives of thunder. */
const MIDDLE = { from: 250, to: 1000, least: -9 } as const;
const powerOf = (ears: Stereo) =>
  ears.reduce((all, ear) => all + ear.reduce((s, v) => s + v * v, 0), 0);
function middleOf(sound: Stereo) {
  const middle = sound.map((ear) => {
    const high = filter("high", MIDDLE.from),
      low = filter("low", MIDDLE.to);
    return ear.map((v) => low.run(high.run(v)));
  }) as unknown as Stereo;
  return toDb(Math.sqrt(powerOf(middle) / powerOf(sound)));
}
/** What each take could stand in for, by how its name starts. */
const KINDS: Record<string, Nature> = {
  ...{ near: "thunder-near", far: "thunder-far", rain: "rain" },
  ...{ birds: "birds", lone: "lone-bird" },
};
const kindOf = (take: string): Nature | undefined =>
  KINDS[take.replace(/\d+$/, "")];
const FOLDER = fileURLToPath(new URL("./sound/recordings", import.meta.url));
for (const file of readdirSync(FOLDER).filter((f) => f.endsWith(".mp3"))) {
  const take = file.replace(".mp3", "");
  const kind = kindOf(take);
  if (!kind) {
    console.log(`       ${take}: no thunder, rain or birds (another film's)`);
    continue;
  }
  const sound = natureFrom(kind, take);
  const list = windows(sound, 0, sound[0].length / RATE);
  const top = list.reduce((best, w) => (w.db > best.db ? w : best));
  const middle = middleOf(sound);
  report(
    `${take.padEnd(6)} ${(sound[0].length / RATE).toFixed(1)} s, loudest at ${top.t.toFixed(1)} s, ${middle.toFixed(1)} dB of it in the middle`,
    [
      // (Birds are above that, where a phone gives everything.)
      !callsOut(kind) && middle < MIDDLE.least && "a phone gives little of it",
    ],
  );
}

const { script, parts } = EPISODE_1;
/** When a moment of a scene is in the film. */
function inFilm(scene: SceneScript, t: number) {
  const part = parts.find(
    (p) => p.scene.name === scene.name && t >= p.from && t < p.to,
  );
  if (!part) throw new Error(`${scene.name} ${t} s is not in the film`);
  return part.start + t - part.from;
}
const FLASHES = [
  inFilm(THE_BOX_ALONE, BOX_ALONE.lightning),
  inFilm(FIRST_KNOCK, BEATS.flash),
  inFilm(FIRST_KNOCK, BEATS.strikes),
];
/** From a flash to its clap, in seconds: a near strike is heard with its light
 *  (the owner, 30 Dec), and the nearest almost at once (31 Dec). */
const LAG = { least: 0.05, most: 0.3 } as const;
/** A clap's loudest against the voices, in dB on a phone: it came down with the
 *  beds (28 Dec), and is still a moment of the story. */
const CLAP = { least: -9, most: -1 } as const;
/** But for the one at the door, which the owner wants to be a roar (30 Dec), and
 *  the one that puts the lamp out (31 Dec). */
const ROARS = {
  at: [
    inFilm(THE_BOX_ALONE, BOX_ALONE.thunder),
    inFilm(FIRST_KNOCK, BEATS.cracks),
  ],
  most: CLAP.most + ROARS_DB,
};
/** How long the clap itself lasts, before it rolls away. */
const CLAPS_S = 0.4;
const raised = RAISED_DB;
const phone = (sound: Stereo) => sound.map(onPhone) as unknown as Stereo;
const heardVoice = windows(
  phone(readWav(join(work, "stem-voice.wav"))),
  0,
  script.seconds,
);
const words = script.lines.map((l) => ({
  from: l.at,
  to: l.at + takeOf(l).seconds,
}));
const voices =
  together(
    heardVoice.filter(
      (w) => w.db > -45 && words.some((l) => w.t >= l.from && w.t < l.to),
    ),
  ) + raised;
const alone = (at: number): Stereo => {
  const ears: Stereo = [
    new Float32Array(script.seconds * RATE),
    new Float32Array(script.seconds * RATE),
  ];
  const sounds = script.sounds.filter(
    (s) => s.at === at && s.kind.startsWith("thunder"),
  );
  // (The knocks stay: a bed holds its breath round them.)
  const knocks = script.sounds.filter((s) => s.kind.endsWith("-knock"));
  layBeds(ears, { ...script, sounds: [...sounds, ...knocks] }, words);
  return ears;
};
// (A clap made of two sounds, a crack and its roll, is heard as one.)
const claps = new Map(
  script.sounds
    .filter((s) => s.kind.startsWith("thunder"))
    .map((s) => [s.at, s.kind]),
);
for (const [at, kind] of claps) {
  const heard = windows(phone(alone(at)), at, Math.min(at + 7, script.seconds));
  const top =
    Math.max(...heard.map((w) => w.db)) + toDb(BEDS_LEVEL) + raised - voices;
  const near = kind === "thunder-near";
  const most = ROARS.at.some((roar) => Math.abs(at - roar) < 0.001)
    ? ROARS.most
    : CLAP.most;
  const lag = Math.min(...FLASHES.map((f) => at - f).filter((s) => s >= 0));
  const onWord = words.some((w) => at < w.to && at + CLAPS_S > w.from);
  report(
    `${kind} ${Math.floor(at / 60)}:${(at % 60).toFixed(2).padStart(5, "0")}, ${near ? `${lag.toFixed(2)} s after its flash, ` : ""}loudest ${top.toFixed(1)} dB over the voices`,
    [
      near && (lag < LAG.least || lag > LAG.most) && "not with its flash",
      near && onWord && "on a word",
      near && top < CLAP.least && "not heard",
      top > most && "somebody jumps",
    ],
  );
}
if (broken) process.exitCode = 1;
