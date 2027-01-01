/** All of a scene's sound put together: a stereo track and its stems. */
import type { SceneScript } from "../engine/scene";
import type { Line } from "../engine/speech";
import type { CharacterId } from "@arena/shared";
import { isBed, layBeds } from "./beds";
import { filter, RATE, samples } from "./dsp";
import { makeSound } from "./foley";
import { holdPeaks } from "./hold-peaks";
import { dipsUnder, stepBack, type Talk } from "./give-way";
import { playMusic } from "./music";
import { panOf } from "./voices";

export type Stereo = readonly [Float32Array, Float32Array];
export const STEMS = ["voice", "music", "sounds", "beds"] as const;
export type Stem = (typeof STEMS)[number];
/** How loud each stem is in the whole. */
export const LEVEL: Record<Stem, number> = {
  voice: 1.89,
  music: 0.8,
  sounds: 0.75,
  beds: 0.75,
};
export const BEDS_LEVEL = LEVEL.beds;
/** How much of each goes into the room: words least, its echo blurs a "t". */
const ROOM: Record<Stem, number> = {
  voice: 0.08,
  music: 0.22,
  sounds: 0.26,
  beds: 0,
};

/** No voice's peak passes this before the whole is raised, in dBFS: the rest
 *  need not duck for it. */
const VOICE_PEAKS = -2.7;

/** Out of doors nothing comes back but a trace. */
const OUTDOORS = 0.15;
/** How far the music steps back while somebody talks, in dB. */
const GIVES_WAY = 5.2;

/** Over the weather, the birds or the night the music leaves them room. */
const OVER_BEDS = 0.8;

/** What speaks a line: its sound, and when that starts. */
export type Speaker = (line: Line<CharacterId>) => {
  sound: Float32Array;
  at: number;
};

function lay(into: Stereo, from: Float32Array, at: number, loud = 1, pan = 0) {
  const start = samples(at);
  const angle = ((pan + 1) * Math.PI) / 4;
  const sides = [Math.cos(angle) * loud, Math.sin(angle) * loud] as const;
  into.forEach((ear, side) => {
    for (let i = 0; i < from.length && start + i < ear.length; i++)
      ear[start + i] += from[i] * sides[side];
  });
}
/** A small wooden room: four echoes that feed each other and dull. */
function room(input: Float32Array, spread: number) {
  const waits = [0.0197, 0.0263, 0.0311, 0.0373].map((s) =>
    samples(s + spread),
  );
  const lines = waits.map((n) => new Float32Array(n));
  const dull = waits.map(() => filter("low", 3000));
  const out = new Float32Array(input.length);
  const kept = 0.68;
  for (let i = 0; i < input.length; i++) {
    const heard = lines.map((l, n) => l[i % waits[n]]);
    const sum = heard.reduce((a, b) => a + b, 0);
    out[i] = sum * 0.5;
    heard.forEach((v, n) => {
      lines[n][i % waits[n]] = input[i] + dull[n].run((v - sum / 2) * kept);
    });
  }
  return out;
}

/** Not even the room's echo of the music is left where it does not play. */
function onlyWhereItPlays(ear: Float32Array, music: SceneScript["music"]) {
  const plays = music
    .map((m) => [samples(m.from), samples(m.to)] as const)
    .sort((a, b) => a[0] - b[0]);
  const edge = samples(0.12);
  let from = 0;
  for (const [starts, ends] of [...plays, [ear.length, ear.length] as const]) {
    ear.fill(0, from, starts);
    for (let i = Math.max(starts, ends - edge); i < ends; i++)
      ear[i] *= (ends - i) / edge;
    from = ends;
  }
}
/** The seconds of a scene that are out of doors. */
const isOutdoors = (script: SceneScript, t: number) =>
  script.outdoors?.some((o) => t >= o.from && t < o.to) ?? false;

export function mixScene(script: SceneScript, speak: Speaker) {
  const blank = (): Stereo => [
    new Float32Array(script.seconds * RATE),
    new Float32Array(script.seconds * RATE),
  ];
  const stems = Object.fromEntries(STEMS.map((s) => [s, blank()])) as Record<
    Stem,
    Stereo
  >;
  const talks: Talk[] = [];
  for (const line of [...script.lines, ...script.screams]) {
    const { sound, at } = speak(line);
    lay(stems.voice, sound, at, 1, panOf(line.who));
    talks.push({
      ...{ from: at, to: at + sound.length / RATE },
      faint: line.faint,
    });
  }
  for (const cue of script.music) {
    const hides = script.sounds.some(
      (s) => isBed(s.kind) && s.at < cue.to && s.at + (s.for ?? 0) > cue.from,
    );
    const { sound, other } = playMusic(cue),
      loud = (hides ? OVER_BEDS : 1) * (cue.loud ?? 1);
    if (other) {
      // (A sound in the middle gives each ear 0.7 of it: so do these two.)
      lay(stems.music, sound, cue.from, loud * Math.SQRT1_2, -1);
      lay(stems.music, other, cue.from, loud * Math.SQRT1_2, 1);
    } else lay(stems.music, sound, cue.from, loud);
  }
  const quieter = dipsUnder(talks, GIVES_WAY);
  for (const ear of stems.music) stepBack(ear, quieter);
  layBeds(stems.beds, script, talks);
  for (const s of script.sounds)
    if (!isBed(s.kind)) lay(stems.sounds, makeSound(s), s.at, s.loud);
  const whole = blank();
  for (const stem of STEMS) {
    const wetness = ROOM[stem];
    stems[stem].forEach((ear, side) => {
      const wet = wetness ? room(ear, side * 0.0017) : undefined;
      let walls = 1;
      for (let i = 0; i < ear.length; i++) {
        if (i % 480 === 0) walls = isOutdoors(script, i / RATE) ? OUTDOORS : 1;
        ear[i] = (ear[i] + (wet ? wet[i] * wetness * walls : 0)) * LEVEL[stem];
      }
      if (stem === "music") onlyWhereItPlays(ear, script.music);
    });
    if (stem === "voice") holdPeaks(stems.voice, VOICE_PEAKS);
    stems[stem].forEach((ear, side) => {
      for (let i = 0; i < ear.length; i++) whole[side][i] += ear[i];
    });
  }
  return { whole, stems };
}
