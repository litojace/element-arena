/** All of a scene's sound put together: a stereo track and its stems. */
import type { SceneScript } from "../engine/scene";
import type { Line } from "../engine/speech";
import type { CharacterId } from "@arena/shared";
import { filter, RATE, samples } from "./dsp";
import { makeRain, makeSound } from "./foley";
import { playMusic } from "./music";
import { voiceOf } from "./voices";

export type Stereo = readonly [Float32Array, Float32Array];
export const STEMS = ["voice", "music", "sounds", "rain"] as const;
export type Stem = (typeof STEMS)[number];
/** How loud each stem is in the whole. */
const LEVEL: Record<Stem, number> = {
  voice: 1.5,
  music: 0.8,
  sounds: 0.75,
  rain: 0.5,
};
/** How much of each goes into the room. */
const ROOM: Record<Stem, number> = {
  voice: 0.16,
  music: 0.22,
  sounds: 0.26,
  rain: 0,
};
/** Real words go less into the room: its echo blurs a "t" away. */
const WORDS_ROOM = 0.08;

const RAIN_EDGE = samples(0.03);
/** Out of doors nothing comes back but a trace. */
const OUTDOORS = 0.15;
/** How far the music steps back while somebody talks, and how fast. */
const GIVES_WAY = 0.55;
const STEPS_BACK_S = 0.18;

/** What speaks a line: its sounds, each with when it starts. */
export type Speaker = (
  line: Line<CharacterId>,
) => { sound: Float32Array; at: number }[];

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

/** The music under the voices: down as a line starts, up when it ends. */
function giveWay(
  music: Stereo,
  talks: readonly { from: number; to: number }[],
) {
  for (const { from, to } of talks) {
    const start = Math.max(0, samples(from - STEPS_BACK_S)),
      end = Math.min(music[0].length, samples(to + STEPS_BACK_S));
    for (let i = start; i < end; i++) {
      const edge = Math.min(i - start, end - i) / samples(STEPS_BACK_S);
      const k = 1 - (1 - GIVES_WAY) * Math.min(1, edge);
      for (const ear of music) ear[i] *= k;
    }
  }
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
  const talks: { from: number; to: number }[] = [];
  for (const line of [...script.lines, ...script.screams])
    for (const { sound, at } of speak(line)) {
      lay(stems.voice, sound, at, 1, voiceOf(line.who).pan);
      talks.push({ from: at, to: at + sound.length / RATE });
    }
  for (const { from, to, piece } of script.music)
    lay(stems.music, playMusic(piece, to - from), from);
  giveWay(stems.music, talks);
  for (const s of script.sounds) {
    if (s.kind === "rain") {
      const ears = makeRain(s.for ?? script.seconds - s.at);
      ears.forEach((ear, side) =>
        ear.forEach((v, i) => {
          const to = samples(s.at) + i;
          if (to >= stems.rain[side].length) return;
          // No click where it starts or stops.
          const edge = Math.min(1, Math.min(i, ear.length - i) / RAIN_EDGE);
          stems.rain[side][to] += v * (s.loud ?? 1) * edge;
        }),
      );
    } else lay(stems.sounds, makeSound(s), s.at, s.loud);
  }
  const hasWords = script.lines.some((line) => line.take);
  const whole = blank();
  for (const stem of STEMS) {
    const wetness = stem === "voice" && hasWords ? WORDS_ROOM : ROOM[stem];
    stems[stem].forEach((ear, side) => {
      const wet = wetness ? room(ear, side * 0.0017) : undefined;
      let walls = 1;
      for (let i = 0; i < ear.length; i++) {
        if (i % 480 === 0) walls = isOutdoors(script, i / RATE) ? OUTDOORS : 1;
        ear[i] = (ear[i] + (wet ? wet[i] * wetness * walls : 0)) * LEVEL[stem];
      }
      if (stem === "music") onlyWhereItPlays(ear, script.music);
      for (let i = 0; i < ear.length; i++) whole[side][i] += ear[i];
    });
  }
  return { whole, stems };
}
