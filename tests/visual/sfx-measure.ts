/**
 * Render and measure sound effects in the page (imported there through the
 * harness's Vite server): tests/visual/skill-sounds.spec.ts and the
 * proposal's renderer (scripts/skill-sfx/render.spec.ts) share it.
 *
 * Loudness is measured as docs/music.md "Loudness, measured" describes: the
 * loudest 50 ms through a phone speaker's range (300 Hz to 9 kHz).
 */
import { cutShort } from "../../apps/client/src/audio";
import { playRecipe, type SfxRecipe } from "../../apps/client/src/sfx";

export const RATE = 48000;
/**
 * Where each slot's casts sit, the loudest 50 ms through a phone's range
 * (dBFS, before the bus): the medians of the shared recipes (sfx-recipes.ts)
 * when the champions got their own sounds (14 Dec). A basic is 4.6 dB under
 * a skill, an ultimate 4.2 dB over it.
 */
export const SLOT_LOUDNESS: Record<"basic" | "skill" | "ultimate", number> = {
  basic: -19.2,
  skill: -14.6,
  ultimate: -10.4,
};
/** How far a champion's own sound may sit from its slot's loudness (dB). */
export const LOUDNESS_TOLERANCE = 1;
/**
 * The highest peak a cast may reach before the bus (dBFS). After the bus's
 * 0.52 that is −2.7 dBFS, under full scale before its limiter.
 */
export const MAX_PEAK_DB = 3;
/** The effects bus's gain (audio.ts SFX_GAIN). */
export const SFX_GAIN = 0.52;
/**
 * A fresh DynamicsCompressor in Chromium holds the first moments down (up
 * to 16 dB on a cast in its first 0.3 s, measured 14 Dec), while the game's
 * bus has run all session: casts start after this lead-in, cut off after.
 */
const LEAD = 1;

/** Seeded noise and Math.random, so two renders of one recipe match. */
export function seedRandom(seed = 7) {
  let s = seed;
  const random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const noise = new Float32Array(RATE);
  for (let i = 0; i < RATE; i++) noise[i] = random() * 2 - 1;
  // playRecipe starts each noise layer at a random point: seed that too.
  Math.random = random;
  return noise;
}

export interface Cast {
  recipe: SfxRecipe;
  /** When it starts (s). */
  at: number;
  volume?: number;
  pan?: number;
}
/**
 * Render casts bare (`bus` null) or through the effects bus at `bus` gain
 * and its −10 dB limiter (audio.ts), as the game plays them.
 */
export async function renderCasts(
  casts: Cast[],
  bus: number | null,
  channels = 1,
) {
  // The same noise for every render, so a sound measures alike in any order.
  const noiseData = seedRandom();
  const { sfxLength } = await import("../../apps/client/src/sfx");
  const seconds = Math.max(...casts.map((c) => c.at + sfxLength(c.recipe)));
  return renderThrough(bus, channels, seconds, (ctx, out) => {
    const noise = ctx.createBuffer(1, RATE, RATE);
    noise.copyToChannel(noiseData, 0);
    for (const c of casts)
      playRecipe(ctx, out, noise, c.recipe, LEAD + c.at, {
        volume: c.volume ?? 1,
        pan: c.pan ?? 0,
      });
  });
}
/** `seconds` of what `play` starts at LEAD, bare or through the bus. */
async function renderThrough(
  bus: number | null,
  channels: number,
  seconds: number,
  play: (ctx: OfflineAudioContext, out: AudioNode) => void,
) {
  const ctx = new OfflineAudioContext(
    channels,
    Math.ceil(RATE * (LEAD + seconds + 0.15)),
    RATE,
  );
  play(ctx, outputOf(ctx, bus));
  const t0 = performance.now();
  const whole = await ctx.startRendering();
  const ms = performance.now() - t0;
  return { buffer: withoutLead(whole), ms };
}

/** Render a recorded sound at `level` through the effects bus (audio.ts). */
export const renderRecording = (
  recording: AudioBuffer,
  level: number,
  bus: number,
) => renderRecordings([{ recording, level, at: 0 }], bus);

/** One recorded sound of a mix, as the game's effects play it. */
export interface PlayedRecording {
  recording: AudioBuffer;
  level: number;
  /** When it plays, s. */
  at: number;
  /** The ratio it plays at (audio.ts callPitch). */
  pitch?: number;
  /** Cut short this long after it began, s. */
  cut?: number;
  /** From `cut` it dies away over this long (s). */
  cutFade?: number;
}

/** Something else that plays into the bus, its times `lead` s later. */
export type Behind = (
  ctx: OfflineAudioContext,
  out: AudioNode,
  lead: number,
) => void;

/**
 * Render recorded sounds, each `at` s, through one effects bus, with what
 * goes on `behind` them (a comic's place), for `seconds` at least; in one
 * channel, as a phone held to be measured, or as many as asked.
 */
export async function renderRecordings(
  plays: readonly PlayedRecording[],
  bus: number,
  {
    behind,
    seconds = 0,
    channels = 1,
  }: { behind?: Behind; seconds?: number; channels?: number } = {},
) {
  const ends = plays.map(
    (p) => p.at + p.recording.duration / Math.min(1, p.pitch ?? 1),
  );
  const ctx = new OfflineAudioContext(
    channels,
    Math.ceil(RATE * (LEAD + Math.max(seconds, ...ends) + 0.15)),
    RATE,
  );
  const out = outputOf(ctx, bus);
  behind?.(ctx, out, LEAD);
  for (const p of plays) {
    const source = ctx.createBufferSource();
    source.buffer = p.recording;
    source.playbackRate.value = p.pitch ?? 1;
    const gain = ctx.createGain();
    gain.gain.value = p.level;
    source
      .connect(gain)
      .connect(
        p.cut ? cutShort(ctx, out, LEAD + p.at + p.cut, p.cutFade) : out,
      );
    source.start(LEAD + p.at);
  }
  return withoutLead(await ctx.startRendering());
}

/** What sounds play into: the effects bus at `bus` gain, or nothing (null). */
function outputOf(ctx: BaseAudioContext, bus: number | null): AudioNode {
  if (bus === null) return ctx.destination;
  const gain = ctx.createGain();
  gain.gain.value = bus;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.knee.value = 6;
  limiter.ratio.value = 12;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.2;
  gain.connect(limiter).connect(ctx.destination);
  return gain;
}

/** A rendering from its first sound on (LEAD cut off). */
function withoutLead(whole: AudioBuffer) {
  // The limiter's look-ahead delays its output by 6 ms: keep that in.
  const from = Math.round(RATE * (LEAD - 0.01));
  const buffer = new AudioBuffer({
    numberOfChannels: whole.numberOfChannels,
    length: whole.length - from,
    sampleRate: RATE,
  });
  for (let c = 0; c < whole.numberOfChannels; c++)
    buffer.copyToChannel(whole.getChannelData(c).subarray(from), c);
  return buffer;
}

const db = (power: number) =>
  Math.round(10 * Math.log10(Math.max(power, 1e-12)) * 10) / 10;
/** The loudest 50 ms of `data`, as power. */
function loudest50(data: Float32Array) {
  const win = Math.round(RATE * 0.05);
  let sum = 0,
    loudest = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i] ** 2;
    if (i >= win) sum -= data[i - win] ** 2;
    loudest = Math.max(loudest, sum / win);
  }
  return loudest;
}
/** `buffer` between two edges (Hz), 24 dB an octave at each. */
async function between(buffer: AudioBuffer, low: number, high: number) {
  const ctx = new OfflineAudioContext(1, buffer.length, RATE);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  let node: AudioNode = source;
  for (const [type, hz] of [
    ["highpass", low],
    ["highpass", low],
    ["lowpass", high],
    ["lowpass", high],
  ] as const) {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = hz;
    node = node.connect(f);
  }
  node.connect(ctx.destination);
  source.start();
  return (await ctx.startRendering()).getChannelData(0);
}
/** `buffer` as a phone's speaker lets it through: 300 Hz to 9 kHz. */
const throughAPhone = (buffer: AudioBuffer) => between(buffer, 300, 9000);
/** Its highest peak, dBFS. */
function peakOf(buffer: AudioBuffer) {
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++)
    for (const v of buffer.getChannelData(ch))
      peak = Math.max(peak, Math.abs(v));
  return db(peak * peak);
}
/**
 * Loudest 50 ms through 300 Hz – 9 kHz and in full (dBFS RMS; in full, its
 * first channel), and the peak (dBFS).
 */
export async function measure(buffer: AudioBuffer) {
  return {
    phoneDb: db(loudest50(await throughAPhone(buffer))),
    fullDb: db(loudest50(buffer.getChannelData(0))),
    peakDb: peakOf(buffer),
  };
}

/** The 50 ms of `data` in the middle of them all, by loudness, as power. */
function median50(data: Float32Array) {
  const win = Math.round(RATE * 0.05),
    powers: number[] = [];
  for (let at = 0; at + win <= data.length; at += win)
    powers.push(
      data.subarray(at, at + win).reduce((sum, v) => sum + v * v, 0) / win,
    );
  return powers.sort((a, b) => a - b)[powers.length >> 1];
}
/** Where a roar sits and a pop, a step or a word is heard: 200 Hz to 2 kHz. */
const middleOf = (buffer: AudioBuffer) => between(buffer, 200, 2000);
/** The loudest 50 ms of a sound in that middle (dBFS). */
export const middleMost = async (buffer: AudioBuffer) =>
  db(loudest50(await middleOf(buffer)));
/** The share of `data`'s 50 ms that are over `floor` (dBFS). */
function shareOver(data: Float32Array, floor: number) {
  const win = Math.round(RATE * 0.05);
  let over = 0,
    all = 0;
  for (let at = 0; at + win <= data.length; at += win, all++)
    if (
      db(data.subarray(at, at + win).reduce((n, v) => n + v * v, 0) / win) >
      floor
    )
      over++;
  return Math.round((over / all) * 100) / 100;
}
/**
 * A sound that goes on (a story's bed): as it mostly is, and at its most; the
 * same in the middle, and how much of the time (0 to 1) it is over `floor`
 * there; and what of it is shrill (3 kHz and up).
 */
export async function measureSteady(buffer: AudioBuffer, floor: number) {
  const phone = await throughAPhone(buffer),
    middle = await middleOf(buffer);
  return {
    phone: db(median50(phone)),
    phoneMost: db(loudest50(phone)),
    middle: db(median50(middle)),
    middleMost: db(loudest50(middle)),
    busy: shareOver(middle, floor),
    shrill: db(median50(await between(buffer, 3000, 12000))),
    full: db(median50(buffer.getChannelData(0))),
    peak: peakOf(buffer),
  };
}

/** A 16-bit PCM WAV of the buffer, base64. */
export function wavBase64(buffer: AudioBuffer) {
  const ch = buffer.numberOfChannels,
    n = buffer.length,
    bytes = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => bytes.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  bytes.setUint32(4, 36 + n * ch * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  bytes.setUint32(16, 16, true);
  bytes.setUint16(20, 1, true);
  bytes.setUint16(22, ch, true);
  bytes.setUint32(24, RATE, true);
  bytes.setUint32(28, RATE * ch * 2, true);
  bytes.setUint16(32, ch * 2, true);
  bytes.setUint16(34, 16, true);
  text(36, "data");
  bytes.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => buffer.getChannelData(c));
  for (let i = 0, at = 44; i < n; i++)
    for (let c = 0; c < ch; c++, at += 2) {
      const v = Math.max(-1, Math.min(1, data[c][i]));
      bytes.setInt16(at, v < 0 ? v * 0x8000 : v * 0x7fff, true);
    }
  let s = "";
  const u8 = new Uint8Array(bytes.buffer);
  for (let i = 0; i < u8.length; i += 0x8000)
    s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
}
