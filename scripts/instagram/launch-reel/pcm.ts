/** 16-bit stereo sound in memory, for the launch Reel's mix (mix.ts). */
import { readFileSync, writeFileSync } from "node:fs";

export const RATE = 48_000;
const HEADER = 44;
/** Left and right by turns, -1 to 1. */
export type Sound = Float32Array;

/** A WAV as game-sound.ts writes it: 48 kHz, stereo, 16-bit, a 44-byte header. */
export function readWav(file: string): Sound {
  const b = readFileSync(file);
  // Read past it, a longer header shifts the sound and swaps left and right.
  if (b.toString("latin1", 36, 40) !== "data")
    throw new Error(
      `${file}: its header holds more than the format; write it with ffmpeg -bitexact`,
    );
  const rate = b.readUInt32LE(24),
    channels = b.readUInt16LE(22),
    bits = b.readUInt16LE(34);
  if (rate !== RATE || channels !== 2 || bits !== 16)
    throw new Error(
      `${file}: ${rate} Hz, ${channels} channels, ${bits} bits; expected ${RATE}, 2, 16`,
    );
  return Float32Array.from(
    { length: (b.length - HEADER) / 2 },
    (_, i) => b.readInt16LE(HEADER + i * 2) / 0x8000,
  );
}

/** As 32-bit float, so a mix over full scale is levelled later, not clipped here. */
export function writeWav(file: string, sound: Sound) {
  const b = Buffer.alloc(HEADER + sound.length * 4);
  b.write("RIFF", 0);
  b.writeUInt32LE(b.length - 8, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(3, 20);
  b.writeUInt16LE(2, 22);
  b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 8, 28);
  b.writeUInt16LE(8, 32);
  b.writeUInt16LE(32, 34);
  b.write("data", 36);
  b.writeUInt32LE(sound.length * 4, 40);
  sound.forEach((v, i) => b.writeFloatLE(v, HEADER + i * 4));
  writeFileSync(file, b);
}

export const fromDb = (db: number) => 10 ** (db / 20);
export const toDb = (v: number) => 20 * Math.log10(Math.max(v, 1e-9));

/** The mean level (RMS) between two moments, in seconds. */
export function levelOf(sound: Sound, from = 0, to = sound.length / 2 / RATE) {
  const a = Math.max(0, Math.round(from * RATE)) * 2;
  const b = Math.min(sound.length, Math.round(to * RATE) * 2);
  if (b <= a) throw new Error(`no sound between ${from} and ${to} s`);
  let sum = 0;
  for (let i = a; i < b; i++) sum += sound[i] ** 2;
  return Math.sqrt(sum / (b - a));
}

/** The loudest `seconds` of a sound: its level, and when it starts. */
export function loudest(sound: Sound, seconds: number) {
  const step = seconds / 10;
  const length = sound.length / 2 / RATE;
  let best = { level: 0, at: 0 };
  for (let t = 0; t + seconds <= length; t += step) {
    const level = levelOf(sound, t, t + seconds);
    if (level > best.level) best = { level, at: t };
  }
  return best;
}
