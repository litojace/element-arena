import type { SoundShape } from "../hero/mouth-shape";
import type { Sound } from "../sound";

/** The two tones that make a vowel that vowel, for a very small animal. */
const VOWELS: Partial<Record<SoundShape, [number, number]>> = { ah: [1150, 1900], ee: [520, 3100], oh: [700, 1250], oo: [460, 950] };
const PITCH = 510;
/** Clear over the garden, under his thunder. */
const LOUD = 0.6;

/** A squeaky little voice: a chirp for each vowel, made here, not recorded. */
export class Voice {
  constructor(private sound: Sound) {}

  chirp(vowel: SoundShape, seconds: number, tune: number) {
    const tones = VOWELS[vowel];
    if (!tones) throw new Error(`voice: ${vowel} is no vowel`);
    this.sound.make((context, out) => {
      const now = context.currentTime,
        end = now + Math.min(0.2, seconds * 0.95),
        cord = context.createOscillator(),
        breath = context.createGain();
      cord.type = "sawtooth";
      cord.frequency.setValueAtTime(PITCH * tune * 0.94, now);
      cord.frequency.linearRampToValueAtTime(PITCH * tune * 1.05, now + (end - now) * 0.4);
      cord.frequency.linearRampToValueAtTime(PITCH * tune * 0.97, end);
      breath.gain.setValueAtTime(0, now);
      breath.gain.linearRampToValueAtTime(LOUD, now + 0.014);
      breath.gain.setValueAtTime(LOUD, end - 0.035);
      breath.gain.linearRampToValueAtTime(0, end);
      for (const tone of tones) {
        const throat = context.createBiquadFilter();
        throat.type = "bandpass";
        throat.frequency.value = tone;
        throat.Q.value = 4.5;
        cord.connect(throat).connect(breath);
      }
      breath.connect(out);
      cord.start(now);
      cord.stop(end);
    });
  }
}
