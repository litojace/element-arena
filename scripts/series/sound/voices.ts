/**
 * Babble: each champion's own voice, speaking a line's syllables with its
 * vowels in the right places, so it sounds like the words without saying
 * them. A buzzing throat through a mouth of moving resonances, plus the
 * noises lips and teeth make. No recording and no service: only this code.
 */
import type { CharacterId } from "@arena/shared";
import { timed, type Line, type Syllable, type Vowel } from "../engine/speech";
import {
  envelope,
  filter,
  randomFrom,
  RATE,
  samples,
  semitones,
  silence,
} from "./dsp";

type Formants = readonly [number, number, number];
/** Where a grown person's mouth resonates, from a vowel's start to its end. */
const VOWELS: Record<Vowel, readonly [Formants, Formants]> = {
  ah: [
    [730, 1090, 2440],
    [700, 1100, 2440],
  ],
  uh: [
    [600, 1190, 2390],
    [620, 1200, 2390],
  ],
  ih: [
    [400, 1920, 2550],
    [390, 1980, 2550],
  ],
  eh: [
    [530, 1840, 2480],
    [540, 1800, 2480],
  ],
  ay: [
    [520, 1850, 2500],
    [330, 2200, 2800],
  ],
  ee: [
    [280, 2250, 2950],
    [270, 2300, 3010],
  ],
  oh: [
    [520, 950, 2400],
    [380, 800, 2300],
  ],
  ow: [
    [760, 1200, 2450],
    [390, 2000, 2550],
  ],
};
const HUM: Formants = [260, 1000, 2100];
const ROUND: Formants = [310, 680, 2200];
/** How strongly each rings; every other one turned over, so two neighbors
 *  never cancel between them. */
const LOUDNESS: Formants = [1, -0.8, 0.55];
/** The throat's buzz softens above this many Hz. */
const THROAT_HZ = 2400;
/** A phone's speaker plays little below this: a line is leveled above it. */
const PHONE_FROM_HZ = 280;
/** What every line is brought to there, before the voice's own `loud`. */
const LINE_RMS = 0.085;

export interface Voice {
  /** Its pitch at rest, in Hz. */
  pitch: number;
  /** How much smaller its mouth is than a person's. */
  small: number;
  /** Air in the voice, 0 to 1. */
  breath: number;
  /** A wobble in pitch: how fast, how many semitones. */
  shakes: { hz: number; by: number };
  /** Roughness: how much every other beat of the throat is held back. */
  growl: number;
  /** A crackle under the voice, for one full of static. */
  buzz: number;
  /** How quickly each syllable speaks up and falls off, in seconds. */
  attack: number;
  release: number;
  loud: number;
  /** Where it sits between the ears, -1 to 1. */
  pan: number;
}
export const VOICES: Partial<Record<CharacterId, Voice>> = {
  // High and quick: a squeak with a spark in it.
  voltkit: {
    pitch: 500,
    small: 1.62,
    breath: 0.05,
    shakes: { hz: 26, by: 0.22 },
    growl: 0,
    buzz: 0.12,
    attack: 0.008,
    release: 0.035,
    loud: 1,
    pan: 0,
  },
  // Small, airy, never quite steady.
  pyranda: {
    pitch: 330,
    small: 1.42,
    breath: 0.3,
    shakes: { hz: 7.4, by: 0.55 },
    growl: 0,
    buzz: 0,
    attack: 0.022,
    release: 0.06,
    loud: 0.9,
    pan: 0.22,
  },
  // Deep, slow and round, with a little gravel at the bottom.
  mossloth: {
    pitch: 98,
    small: 0.84,
    breath: 0.07,
    shakes: { hz: 3.1, by: 0.16 },
    growl: 0.3,
    buzz: 0,
    attack: 0.05,
    release: 0.13,
    loud: 1.15,
    pan: -0.22,
  },
};
export function voiceOf(who: CharacterId): Voice {
  const voice = VOICES[who];
  if (!voice) throw new Error(`No voice made for ${who} yet`);
  return voice;
}

/** How long the mouth takes to reach the vowel, by what comes before it. */
const REACH: Record<Syllable["onset"], number> = {
  none: 0.02,
  stop: 0.045,
  voiced: 0.05,
  nasal: 0.09,
  hiss: 0.05,
  glide: 0.1,
};
const lerp = (a: Formants, b: Formants, k: number) =>
  a.map((v, i) => v + (b[i] - v) * k) as unknown as Formants;

function mouthShape(s: Syllable, t: number): Formants {
  const [from, to] = VOWELS[s.vowel];
  const k = Math.min(1, Math.max(0, t / s.for));
  const vowel = lerp(from, to, k * k * (3 - 2 * k));
  const reached = Math.min(1, t / REACH[s.onset]);
  const start =
    s.onset === "nasal" || s.onset === "voiced"
      ? HUM
      : s.onset === "glide"
        ? ROUND
        : vowel;
  return lerp(start, vowel, reached);
}

/** Lips and teeth: a puff for a stop, a longer hiss. */
function addNoise(
  out: Float32Array,
  at: number,
  kind: "stop" | "hiss",
  voice: Voice,
  loud: number,
  random: () => number,
) {
  const long = kind === "stop" ? 0.022 : 0.075;
  const hz = (kind === "stop" ? 1900 : 4300) * (0.55 + voice.small * 0.45);
  const shape = filter("band", hz, kind === "stop" ? 0.9 : 1.3);
  const from = samples(at);
  for (let i = 0; i < samples(long) && from + i < out.length; i++) {
    const t = i / RATE;
    const env =
      kind === "stop" ? Math.exp(-t / 0.007) : envelope(t, long, 0.012, 0.04);
    out[from + i] +=
      shape.run(random() * 2 - 1) * env * loud * (kind === "stop" ? 1 : 0.5);
  }
}

/** Rounds off a saw's jump at the turn of each beat, so it doesn't whistle. */
function corner(phase: number, step: number) {
  if (phase < step) return 2 * (phase / step) - (phase / step) ** 2 - 1;
  if (phase > 1 - step) {
    const k = (phase - 1) / step;
    return k * k + 2 * k + 1;
  }
  return 0;
}
/** What makes a line as loud as the next where a phone can play it. */
export function levelingOf(line: Float32Array, loud: number) {
  const heard = filter("high", PHONE_FROM_HZ);
  let sum = 0,
    counted = 0;
  for (const v of line) {
    const h = heard.run(v);
    if (Math.abs(h) < 1e-4) continue;
    sum += h * h;
    counted++;
  }
  if (!counted) throw new Error("A line came out silent");
  return (LINE_RMS * loud) / Math.sqrt(sum / counted);
}

/** A line spoken, from its first syllable: starts at `line.at` in the film. */
export function speak(
  line: Line<CharacterId>,
  voice: Voice = voiceOf(line.who),
): Float32Array {
  const spoken = timed(line);
  const last = spoken.at(-1)!;
  const out = silence(last.at + last.for - line.at + 0.3);
  const random = randomFrom(line.id.length * 131 + line.text.length + 7);
  let phase = 0,
    beat = 0,
    drift = 0;
  const throat = filter("low", THROAT_HZ, 0.6);
  const chest = filter("high", voice.pitch * 1.1, 0.6);
  const mouth = LOUDNESS.map(() => filter("band", 1000, 8));

  for (const s of spoken) {
    const start = s.at - line.at,
      loud = s.loud ?? 1;
    const [from, to] = s.pitch;
    if (s.onset === "stop" || s.onset === "hiss")
      addNoise(out, start, s.onset, voice, loud * 0.5, random);
    if (s.ends === "stop" || s.ends === "hiss")
      addNoise(out, start + s.for + 0.012, s.ends, voice, loud * 0.3, random);
    const hums = s.ends === "nasal" ? 0.09 : 0;
    const long = s.for + hums;
    for (let i = 0; i < samples(long); i++) {
      const t = i / RATE;
      const k = Math.min(1, t / s.for);
      drift += (random() - 0.5) * 0.004 - drift * 0.0008;
      const note =
        from +
        (to - from) * k * k * (3 - 2 * k) +
        voice.shakes.by *
          Math.sin(2 * Math.PI * voice.shakes.hz * (start + t)) +
        // Falls onto each note from a little above, as animals do.
        1.1 * Math.exp(-t / 0.03) +
        drift;
      const hz = voice.pitch * semitones(note);
      phase += hz / RATE;
      if (phase >= 1) {
        phase -= 1;
        beat ^= 1;
      }
      const buzz = 2 * phase - 1 - corner(phase, hz / RATE);
      const held = beat ? 1 - voice.growl : 1;
      const spark =
        voice.buzz * (Math.sin(2 * Math.PI * 118 * (start + t)) > 0.6 ? 1 : 0);
      const source =
        throat.run(buzz * held) +
        voice.breath * (random() * 2 - 1) * 0.6 +
        spark * (random() - 0.5);
      if (i % 24 === 0) {
        const shape = t < s.for ? mouthShape(s, t) : HUM;
        shape.forEach((f, n) =>
          mouth[n].tune(f * voice.small, n === 0 ? 5 : 8),
        );
      }
      const voiced = mouth.reduce(
        (sum, m, n) => sum + m.run(source) * LOUDNESS[n],
        0,
      );
      const env = envelope(
        t,
        long,
        voice.attack,
        Math.min(voice.release, long / 2),
      );
      // A nasal starts as a hum behind closed lips.
      const lips =
        s.onset === "nasal" && t < 0.07 ? 0.45 + (t / 0.07) * 0.55 : 1;
      out[samples(start) + i] +=
        chest.run(voiced) * env * lips * loud * (t < s.for ? 1 : 0.5);
    }
  }
  const gain = levelingOf(out, voice.loud * (line.loud ?? 1));
  return out.map((v) => v * gain);
}
