/**
 * What is heard behind a scene all the while: a few long recordings that
 * loop without a seam (wind, the sea, night insects), each at its own level
 * and through its own filters. Only a story comic has them (owner, 27 Dec:
 * a page sounds like its place; story/comic/soundscapes/ says which): a
 * court never does (CLAUDE.md, "Courts have no background ambience").
 *
 * A bed two scenes share plays on as one gives way to the other, its level
 * and filters moving over: nothing starts again. One not decoded yet comes
 * in, faded, as soon as it is, and all of them start again on a fresh audio
 * context (audio.ts `rebuild`), which `keep` looks after while any is wanted.
 */
import { SOUND_FILES, type BedId } from "./sound-files";

/** One bed of a scene: how loud, and what of it is let through. */
export interface BedLayer {
  bed: BedId;
  /** Of its usual level: 1 unless given. */
  volume?: number;
  /** Only what is above, and below, this (Hz): the same wind, far off. */
  above?: number;
  below?: number;
}

/** What a screen plays its beds through. */
export interface BedPlayer {
  /** These beds from now on, the others gone, over `seconds`. */
  play(layers: readonly BedLayer[], seconds: number): void;
  /** All of them at `level` of what they are, within `seconds`. */
  level(level: number, seconds: number): void;
}

/** Everything a bed lets through when it names no edge (Hz). */
const LOWEST = 20,
  HIGHEST = 16000;
/** How often the beds wanted are checked against those playing (ms). */
const KEEP_MS = 250;
/** A bed that was not decoded in time comes in over this long (s). */
const LATE_RISE = 1.2;

interface Voice {
  source: AudioBufferSourceNode;
  gain: GainNode;
  above: BiquadFilterNode;
  below: BiquadFilterNode;
}

/**
 * Move `param` to `to`, there (95%) in `seconds`, from wherever it is: a
 * curve that starts at the value of the moment, so a change that comes
 * before the last one ended never jumps.
 */
function glide(param: AudioParam, to: number, now: number, seconds: number) {
  param.cancelScheduledValues(now);
  param.setTargetAtTime(to, now, Math.max(0.01, seconds / 3));
}

export class SoundBeds implements BedPlayer {
  private wanted: readonly BedLayer[] = [];
  private loudness = 1;
  private voices = new Map<BedId, Voice>();
  /** The context the voices play on, and the gain all of them go through. */
  private on?: { ctx: BaseAudioContext; all: GainNode };
  private keeper?: ReturnType<typeof setInterval>;

  /**
   * `out`: the running context and the bus to play into, or none while
   * nothing can be heard. `ready`: a bed's recording, once decoded.
   */
  constructor(
    private readonly out: () =>
      { ctx: BaseAudioContext; bus: AudioNode } | undefined,
    private readonly ready: (bed: BedId) => AudioBuffer | undefined,
  ) {}

  /** The beds playing now (for the tests). */
  playing() {
    return [...this.voices.keys()];
  }

  play(layers: readonly BedLayer[], seconds: number) {
    this.wanted = layers;
    this.keep(seconds);
    clearInterval(this.keeper);
    this.keeper = layers.length
      ? setInterval(() => this.keep(LATE_RISE), KEEP_MS)
      : undefined;
    if (!this.on) return;
    const now = this.on.ctx.currentTime;
    for (const [bed, voice] of this.voices) {
      const layer = layers.find((l) => l.bed === bed);
      if (layer) this.shape(voice, layer, now, seconds);
      else this.end(bed, voice, now, seconds);
    }
  }

  level(level: number, seconds: number) {
    this.loudness = level;
    if (this.on)
      glide(this.on.all.gain, level, this.on.ctx.currentTime, seconds);
  }

  /** Every bed wanted plays: start those that don't yet, over `rise` s. */
  private keep(rise: number) {
    const out = this.out();
    if (!out) return;
    if (this.on?.ctx !== out.ctx) {
      // (A fresh context: what played on the old one went with it.)
      this.voices.clear();
      const all = out.ctx.createGain();
      all.gain.value = this.loudness;
      all.connect(out.bus);
      this.on = { ctx: out.ctx, all };
    }
    for (const layer of this.wanted) {
      if (this.voices.has(layer.bed)) continue;
      const buffer = this.ready(layer.bed);
      if (buffer) this.start(layer, buffer, rise);
    }
  }

  private start(layer: BedLayer, buffer: AudioBuffer, rise: number) {
    const { ctx, all } = this.on!;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource(),
      above = ctx.createBiquadFilter(),
      below = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    const { from, to } = SOUND_FILES[layer.bed].loop;
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = from;
    source.loopEnd = to;
    above.type = "highpass";
    above.frequency.value = layer.above ?? LOWEST;
    below.type = "lowpass";
    below.frequency.value = layer.below ?? HIGHEST;
    // (Its own value, not one scheduled at `now`: `glide` cancels those.)
    gain.gain.value = 0;
    source.connect(above).connect(below).connect(gain).connect(all);
    source.onended = () => {
      for (const node of [source, above, below, gain]) node.disconnect();
    };
    // Anywhere in it: a scene read twice doesn't open on the same gust.
    source.start(now, from + Math.random() * (to - from));
    const voice = { source, gain, above, below };
    this.voices.set(layer.bed, voice);
    this.shape(voice, layer, now, rise);
  }

  private shape(voice: Voice, layer: BedLayer, now: number, seconds: number) {
    const level = SOUND_FILES[layer.bed].gain * (layer.volume ?? 1);
    glide(voice.gain.gain, level, now, seconds);
    glide(voice.above.frequency, layer.above ?? LOWEST, now, seconds);
    glide(voice.below.frequency, layer.below ?? HIGHEST, now, seconds);
  }

  private end(bed: BedId, voice: Voice, now: number, seconds: number) {
    this.voices.delete(bed);
    glide(voice.gain.gain, 0, now, seconds);
    // (Three times the fade: the curve is 80 dB down, so no click.)
    voice.source.stop(now + seconds * 3);
  }
}
